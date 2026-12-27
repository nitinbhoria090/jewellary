import express from 'express';
import { z } from 'zod';
import llm from '../config/groq.js';
// import { ChatGroq } from '@langchain/groq';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import Product from '../models/Product.js';
const router = express.Router();


const chatSchema = z.object({
  message: z.string().trim().min(1).max(1000),
});

const SYSTEM_PROMPT = `You are a helpful AI assistant for Royal Jewellers, a jewellery store based in Hisar, Haryana, India.
Help customers with information about jewellery products including diamond rings, gold jewellery, silver jewellery, bridal jewellery, earrings, necklaces, bangles and pendants.

When a user asks about a product price or product details, use the product information provided in the context to answer accurately. If you don't have enough information, suggest they browse the collections or enquire for a personalised quote.

Keep answers concise, friendly and professional. Mention prices in Indian Rupees (₹) when known. Do not invent prices or product details that are not provided. If a specific product is not in the provided catalogue, say so politely and direct them to the website collections.`;


async function buildProductContext(query) {
  try {
    const searchTerms = query
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter((term) => term.length > 2)
      .slice(0, 5);

    if (!searchTerms.length) {
      return '';
    }

    const products = await Product.find({
      isAvailable: true,
      $or: searchTerms.flatMap((term) => [
        { name: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
        { metalType: { $regex: term, $options: 'i' } },
      ]),
    })
      .populate('category', 'name')
      .limit(6)
      .lean();

    return products
      .map((p) => {
        const price =
          p.price != null
            ? `₹${Number(p.price).toLocaleString('en-IN')}`
            : 'Price on request';

        return `- ${p.name} (${p.SKU}): ${price}. Category: ${
          p.category?.name || 'N/A'
        }. Description: ${p.description || 'Not specified'}. Metal: ${
          p.metalType || 'Not specified'
        }, Purity: ${p.purity || 'Not specified'}, Weight: ${
          p.weight || 'Not specified'
        }. Available: Yes.`;
      })
      .join('\n');
  } catch (err) {
    console.error('AI product context error:', err.message);
    return '';
  }
}



router.post('/chat', async (req, res, next) => {
  try {
    const { message } = chatSchema.parse(req.body);

    if (!process.env.GROQ_API_KEY) {
      return res.status(503).json({
        success: false,
        message: 'AI assistant is not configured'
      });
    }

    // Fetch jewellery products from MongoDB
    const productContext = await buildProductContext(message);

    // Prepare messages for Groq
    const messages = [
      new SystemMessage(SYSTEM_PROMPT),
      new SystemMessage(
        `Product catalogue context:
        ${productContext || 'No matching products found in the catalogue.'}`
      ),
      new HumanMessage(message),
    ];

    // Use the reusable Groq model from config/groq.js
    const response = await llm.invoke(messages);

    return res.status(200).json({
      success: true,
      reply: response.content
    });

  } catch (err) {
    console.error('AI Chat Error:', err);
    next(err);
  }
});


export default router;
