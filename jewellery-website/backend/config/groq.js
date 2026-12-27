
// // import { ChatGroq } from "@langchain/groq";
// import llm from '../config/groq.js';

// const llm = new ChatGroq({
//   model: "openai/gpt-oss-120b",
//   apiKey: process.env.GROQ_API_KEY,
//   temperature: 0.3,
// });

// export default llm;

import { ChatGroq } from "@langchain/groq";

const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  apiKey: process.env.GROQ_API_KEY,
  temperature: 0.3,
});

export default llm;
