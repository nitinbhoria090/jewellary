import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MessageCircle, Phone } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ProductCard from '../components/ProductCard';
import api from '../services/api';
import { formatINR } from '../utils/format';

export default function Product() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [settings, setSettings] = useState({});
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [form, setForm] = useState({ customerName: '', phone: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/products/${slug}`).then(res => {
      setProduct(res.data); setActiveImage(0);
      document.title = `${res.data.name} | Royal Jewellers`;
      if (res.data.category?._id) api.get(`/products?category=${res.data.category._id}&limit=4`).then(r => setRelated(r.data.items.filter(p => p.slug !== slug))).catch(() => {});
    }).catch(() => setProduct(null));
    api.get('/settings').then(res => setSettings(res.data)).catch(() => {});
  }, [slug]);

  async function submit(e) {
    e.preventDefault(); setSubmitting(true);
    try {
      await api.post('/enquiries', { ...form, product: product._id });
      toast.success('Your enquiry has been sent');
      setForm({ customerName: '', phone: '', email: '', message: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Unable to send your enquiry'); }
    finally { setSubmitting(false); }
  }

  if (!product) return <div className="empty-state page-shell"><h1>Product unavailable</h1><Link className="button outline" to="/collections">Return to collections</Link></div>;
  const images = product.images?.length ? product.images : ['https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=82'];
  const message = `Hello, I am interested in ${product.name} (SKU: ${product.SKU}). Product URL: ${window.location.href}`;
  const whatsapp = `https://wa.me/${settings.whatsappNumber || '919999999999'}?text=${encodeURIComponent(message)}`;

  return (
    <div className="product-page page-shell">
      <div className="breadcrumb"><Link to="/collections">Collections</Link><span>/</span><span>{product.category?.name}</span></div>
      <div className="product-detail">
        <div className="gallery">
          <div className="thumbs">{images.map((image, index) => <button className={activeImage === index ? 'active' : ''} key={image} onClick={() => setActiveImage(index)}><img src={image} alt={`${product.name} view ${index + 1}`} /></button>)}</div>
          <div className="main-image"><img src={images[activeImage]} alt={product.name} /></div>
        </div>
        <div className="product-summary">
          <p className="eyebrow">{product.category?.name}</p><h1>{product.name}</h1>
          <p className="detail-price">{product.price ? formatINR(product.price) : 'Price on request'}</p>
          <p className="availability">{product.isAvailable ? 'Available' : 'Currently unavailable'}</p>
          <p>{product.description}</p>
          <dl className="specs">
            <div><dt>SKU</dt><dd>{product.SKU}</dd></div><div><dt>Metal</dt><dd>{product.metalType || 'Not specified'}</dd></div>
            <div><dt>Purity</dt><dd>{product.purity || 'Not specified'}</dd></div><div><dt>Weight</dt><dd>{product.weight || 'On request'}</dd></div>
          </dl>
          <div className="enquiry-actions"><button className="button gold" onClick={() => document.querySelector('#enquiry-form')?.scrollIntoView({ behavior: 'smooth' })}><Phone /> Enquire</button><a className="button whatsapp" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp Enquiry</a></div>
        </div>
      </div>
      <div className="enquiry-box" id="enquiry-form">
        <div><p className="eyebrow">Personal Assistance</p><h2>Enquire about this piece</h2><p>Share your details and our team will get back to you.</p></div>
        <form onSubmit={submit}>
          <div className="form-row"><label>Name<input required value={form.customerName} onChange={e => setForm({ ...form, customerName: e.target.value })} /></label><label>Phone<input required pattern="[+0-9 ()-]{8,30}" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></label></div>
          <label>Email <span>(optional)</span><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
          <label>Message<textarea required minLength="5" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></label>
          <button className="button gold" disabled={submitting}>{submitting ? 'Sending...' : 'Send Enquiry'}</button>
        </form>
      </div>
      {related.length > 0 && <section className="section"><div className="section-heading"><h2>You May Also Like</h2></div><div className="product-grid">{related.slice(0,4).map(p => <ProductCard key={p._id} product={p} settings={settings} />)}</div></section>}
    </div>
  );
}
