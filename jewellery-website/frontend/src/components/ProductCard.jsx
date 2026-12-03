import { Heart, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../utils/format';

export default function ProductCard({ product, settings }) {
  const whatsapp = settings?.whatsappNumber ? `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(`Hello, I am interested in ${product.name} (${product.SKU}). ${window.location.origin}/product/${product.slug}`)}` : null;
  return (
    <article className="product-card">
      <Link className="product-image" to={`/product/${product.slug}`}>
        <img src={product.images?.[0] || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=82'} alt={product.name} loading="lazy" />
        {product.isFeatured && <span className="badge">Signature</span>}
        <button className="heart" type="button" aria-label="Save product"><Heart /></button>
      </Link>
      <div className="product-info">
        <p className="eyebrow">{product.category?.name || 'Jewellery'}</p>
        <Link to={`/product/${product.slug}`}><h3>{product.name}</h3></Link>
        <p className="price">{product.price ? formatINR(product.price) : 'Price on request'}</p>
        {whatsapp && <a className="text-link" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Enquire</a>}
      </div>
    </article>
  );
}
