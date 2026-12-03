import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Collections from './pages/Collections';
import Product from './pages/Product';
import { About, Contact, Legal } from './pages/InfoPages';
import NotFound from './pages/NotFound';
import AdminLogin from './admin/AdminLogin';
import AdminDashboard from './admin/AdminDashboard';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="collections" element={<Collections />} />
        <Route path="product/:slug" element={<Product />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Legal title="Privacy Policy"><p>This demonstration website may collect contact details submitted through enquiries and use them only to respond to customer requests.</p></Legal>} />
        <Route path="terms" element={<Legal title="Terms & Conditions"><p>Products, prices and availability shown in this demonstration catalogue may change. Purity and certification details must be confirmed by the business before a sale.</p></Legal>} />
        <Route path="shipping-returns" element={<Legal title="Shipping & Returns"><p>Online ordering is not enabled in this catalogue demonstration. Delivery, insurance and return terms should be confirmed with the showroom.</p></Legal>} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin/login" element={<AdminLogin />} />
      <Route path="admin" element={<AdminDashboard />} />
    </Routes>
  );
}
