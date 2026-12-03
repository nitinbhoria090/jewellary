import { useEffect, useState } from 'react';
import { ArrowRight, Gem, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});
  useEffect(() => {
    Promise.all([api.get('/products?limit=8'), api.get('/categories'), api.get('/settings')]).then(([p, c, s]) => {
      setProducts(p.data.items); setCategories(c.data); setSettings(s.data);
    }).catch(() => {});
  }, []);
  const collectionImages = [
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=82'
  ];

  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">The Royal Collection</p>
          <h1>Jewellery That<br />Tells Your Story</h1>
          <p>Modern heirlooms, thoughtfully designed and crafted to be treasured for generations.</p>
          <Link className="button gold" to="/collections">Shop Collection <ArrowRight /></Link>
        </div>
        <div className="hero-image">
          <img src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1400&q=88" alt="Fine jewellery collection" />
        </div>
      </section>

      <section className="section">
        <div className="section-heading"><div><p className="eyebrow">Explore</p><h2>Featured Collections</h2></div><Link className="text-link" to="/collections">View all <ArrowRight /></Link></div>
        <div className="collection-grid">
          {(categories.length ? categories : [{ name: 'Gold Jewellery' }, { name: 'Diamond Jewellery' }, { name: 'Bridal Jewellery' }]).slice(0, 3).map((category, index) => (
            <Link className="collection-card" key={category.name} to={`/collections?category=${encodeURIComponent(category.name)}`}>
              <img src={category.image || collectionImages[index]} alt={category.name} loading="lazy" />
              <div><h3>{category.name}</h3><span>Discover <ArrowRight /></span></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section ivory">
        <div className="section-heading"><div><p className="eyebrow">Selected for you</p><h2>Best Sellers</h2></div></div>
        {products.length ? <div className="product-grid">{products.slice(0, 4).map(product => <ProductCard key={product._id} product={product} settings={settings} />)}</div> : <div className="loading-grid">{[1,2,3,4].map(i => <div className="skeleton" key={i}/>)}</div>}
      </section>

      <section className="story-section">
        <div className="story-image"><img src="https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=1100&q=82" alt="Jewellery craftsmanship" loading="lazy" /></div>
        <div className="story-copy"><p className="eyebrow">Our Heritage</p><h2>Beauty, Crafted with Meaning</h2><p>At Royal Jewellers, every piece begins with a story. Guided by traditional artistry and a modern eye, our collections celebrate the moments and people that matter most.</p><Link className="button outline" to="/about">Discover Our Story</Link></div>
      </section>

      <section className="values section">
        <div><Gem /><h3>Curated Excellence</h3><p>Distinctive designs selected for lasting beauty and everyday joy.</p></div>
        <div><ShieldCheck /><h3>Transparent Guidance</h3><p>Clear product information and personal assistance before every purchase.</p></div>
        <div><Sparkles /><h3>Personal Service</h3><p>Warm, attentive service at our showroom and over WhatsApp.</p></div>
      </section>

      <section className="testimonial section">
        <p className="eyebrow">Kind Words</p><blockquote>“A beautiful collection and genuinely thoughtful service. Our family found the perfect piece for an important celebration.”</blockquote><p>— A Royal Jewellers Customer</p>
      </section>

      <section className="newsletter">
        <div><p className="eyebrow">The Royal Letter</p><h2>Stories of Elegance</h2><p>New collections, jewellery care and special showroom events.</p></div>
        <form onSubmit={e => { e.preventDefault(); e.currentTarget.reset(); }}>
          <label className="sr-only" htmlFor="newsletter-email">Email address</label>
          <input id="newsletter-email" type="email" placeholder="Email address" required />
          <button type="submit">Subscribe</button>
        </form>
      </section>
    </>
  );
}
