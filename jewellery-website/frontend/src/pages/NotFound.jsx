import { Link } from 'react-router-dom';
export default function NotFound() { return <div className="empty-state page-shell"><p className="eyebrow">404</p><h1>Page Not Found</h1><Link className="button gold" to="/">Return Home</Link></div>; }
