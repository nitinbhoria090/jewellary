import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import api from '../services/api';

export function About() {
  return (
    <div>
      <header className="inner-hero"><p className="eyebrow">Our Story</p><h1>Tradition, Thoughtfully Modern</h1></header>
      <section className="story-section"><div className="story-image"><img src="https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=1100&q=82" alt="Jewellery artisan at work" /></div><div className="story-copy"><p className="eyebrow">Royal Jewellers</p><h2>Created for your most meaningful moments</h2><p>Based in Hisar, Haryana, Royal Jewellers brings together considered design, enduring materials and warm personal service. Our collection is a demonstration catalogue for a modern local jewellery business.</p></div></section>
      <section className="values section"><div><h3>Craftsmanship</h3><p>Details, proportions and finishing guide every collection.</p></div><div><h3>Integrity</h3><p>Honest guidance and clear product information build lasting trust.</p></div><div><h3>Personal Service</h3><p>We help each customer choose with confidence and care.</p></div></section>
    </div>
  );
}

export function Contact() {
  const [settings, setSettings] = useState({});
  const [form, setForm] = useState({ customerName: '', phone: '', email: '', message: '' });
  useEffect(() => { api.get('/settings').then(res => setSettings(res.data)).catch(() => {}); }, []);
  async function submit(e) {
    e.preventDefault();
    try { await api.post('/enquiries', form); toast.success('Thank you. We will contact you shortly.'); setForm({ customerName: '', phone: '', email: '', message: '' }); }
    catch (err) { toast.error(err.response?.data?.message || 'Unable to send your message'); }
  }
  const mapQuery = encodeURIComponent(settings.address || 'Hisar, Haryana, India');
  return (
    <div className="page-shell">
      <header className="page-heading"><p className="eyebrow">Visit Us</p><h1>Contact Royal Jewellers</h1></header>
      <div className="contact-grid">
        <div className="contact-details"><h2>Our Showroom</h2><p><strong>Address</strong><br />{settings.address}</p><p><strong>Phone</strong><br />{settings.phone}</p><p><strong>Email</strong><br />{settings.email}</p><p><strong>Hours</strong><br />{settings.businessHours}</p><a className="button whatsapp" target="_blank" rel="noreferrer" href={`https://wa.me/${settings.whatsappNumber || '919999999999'}?text=${encodeURIComponent('Hello, I would like to enquire about your jewellery collection.')}`}>Message on WhatsApp</a></div>
        <form className="contact-form" onSubmit={submit}><h2>Send a Message</h2><label>Name<input required value={form.customerName} onChange={e => setForm({...form, customerName:e.target.value})}/></label><label>Phone<input required value={form.phone} onChange={e => setForm({...form, phone:e.target.value})}/></label><label>Email<input type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})}/></label><label>Message<textarea required minLength="5" value={form.message} onChange={e => setForm({...form, message:e.target.value})}/></label><button className="button gold">Send Message</button></form>
      </div>
      <iframe className="map" title="Royal Jewellers location" loading="lazy" src={`https://www.google.com/maps?q=${mapQuery}&output=embed`} />
    </div>
  );
}

export function Legal({ title, children }) {
  return <div className="legal page-shell"><h1>{title}</h1><div>{children}</div></div>;
}
