import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import api from '../services/api';
import AIAssistant from './AIAssistant';

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState({});
  const location = useLocation();

  useEffect(() => {
    api.get('/settings').then(res => setSettings(res.data)).catch(() => {});
  }, []);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [location.pathname]);

  const nav = [
    ['Collections', '/collections'],
    ['Gold', '/collections?category=Gold%20Jewellery'],
    ['Diamond', '/collections?category=Diamond%20Jewellery'],
    ['Bridal', '/collections?category=Bridal%20Jewellery'],
    ['About', '/about'],
    ['Contact', '/contact']
  ];

  return (
    <div>
      <div className="announcement">Complimentary insured delivery across India · Complimentary gift wrapping</div>
      <header className="navbar">
        <button className="icon-button mobile-only" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
        <Link className="brand" to="/">
          <span className="brand-mark">{settings.logo ? <img src={settings.logo} alt="" /> : 'RJ'}</span>
          <span><strong>{settings.businessName || 'Royal Jewellers'}</strong><small>Hisar · Haryana</small></span>
        </Link>
        <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
          <button className="icon-button close-menu" aria-label="Close menu" onClick={() => setOpen(false)}><X /></button>
          {nav.map(([label, to]) => <NavLink key={label} to={to}>{label}</NavLink>)}
        </nav>
        <div className="nav-actions">
          <Link className="icon-button" to="/collections" aria-label="Search"><Search /></Link>
          <Link className="icon-button" to="/collections" aria-label="Collections"><ShoppingBag /></Link>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="footer">
        <div className="footer-grid">
          <div><div className="footer-brand">Royal Jewellers</div><p>Timeless elegance, crafted for generations.</p></div>
          <div><h4>Discover</h4><Link to="/collections">Collections</Link><Link to="/about">Our Story</Link><Link to="/contact">Visit Our Store</Link></div>
          <div><h4>Customer Care</h4><Link to="/shipping-returns">Shipping & Returns</Link><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms</Link></div>
          <div><h4>Visit & Contact</h4><p>{settings.address || 'Hisar, Haryana, India'}</p><p>{settings.phone || '+91 99999 99999'}</p><p>{settings.email || 'hello@royaljewellers.in'}</p></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Royal Jewellers</span><span>Demonstration catalogue</span></div>
      </footer>
      <AIAssistant />
    </div>
  );
}
