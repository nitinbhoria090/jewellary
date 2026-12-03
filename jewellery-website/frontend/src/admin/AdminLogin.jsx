import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  if (admin) return <Navigate to="/admin" replace />;
  async function submit(e) {
    e.preventDefault(); setLoading(true);
    try { await login(form.email, form.password); toast.success('Welcome back'); navigate('/admin'); }
    catch (err) { toast.error(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  }
  return <div className="login-page"><form className="login-card" onSubmit={submit}><div className="brand-mark">RJ</div><p className="eyebrow">Administration</p><h1>Royal Jewellers</h1><label>Email<input type="email" required value={form.email} onChange={e => setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" required minLength="8" value={form.password} onChange={e => setForm({...form,password:e.target.value})}/></label><button className="button gold" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button></form></div>;
}
