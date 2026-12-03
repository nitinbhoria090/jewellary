import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { BarChart3, Boxes, FolderTree, Inbox, LogOut, Settings as SettingsIcon, Plus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { admin, loading, logout } = useAuth();
  const [tab, setTab] = useState('overview');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [settings, setSettings] = useState({});
  const [productForm, setProductForm] = useState({ name:'',SKU:'',description:'',price:'',category:'',metalType:'',purity:'',weight:'',images:[],isAvailable:true,isFeatured:false });
  const [categoryForm, setCategoryForm] = useState({ name:'',description:'',image:'' });
  const [editingProduct, setEditingProduct] = useState(null);

  async function refresh() {
    try {
      const [p,c,e,s] = await Promise.all([api.get('/products?limit=100'),api.get('/categories'),api.get('/enquiries'),api.get('/settings')]);
      setProducts(p.data.items); setCategories(c.data); setEnquiries(e.data); setSettings(s.data);
    } catch (err) { toast.error(err.response?.data?.message || 'Unable to load admin data'); }
  }
  useEffect(() => { if (admin) refresh(); }, [admin]);
  if (loading) return <div className="admin-loading">Loading...</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  async function saveProduct(e) {
    e.preventDefault();
    const payload = {...productForm, price: productForm.price === '' ? null : Number(productForm.price)};
    try {
      if (editingProduct) await api.put(`/products/${editingProduct}`, payload); else await api.post('/products', payload);
      toast.success('Product saved'); setEditingProduct(null); setProductForm({ name:'',SKU:'',description:'',price:'',category:'',metalType:'',purity:'',weight:'',images:[],isAvailable:true,isFeatured:false }); refresh();
    } catch (err) { toast.error(err.response?.data?.message || 'Unable to save product'); }
  }
  function editProduct(p) {
    setEditingProduct(p._id); setProductForm({name:p.name,SKU:p.SKU,description:p.description||'',price:p.price||'',category:p.category?._id||'',metalType:p.metalType||'',purity:p.purity||'',weight:p.weight||'',images:p.images||[],isAvailable:p.isAvailable,isFeatured:p.isFeatured}); setTab('products');
  }
  async function deleteProduct(p) {
    if (!window.confirm(`Delete ${p.name}?`)) return;
    try { await api.delete(`/products/${p._id}`); toast.success('Product deleted'); refresh(); } catch (err) { toast.error(err.response?.data?.message || 'Unable to delete product'); }
  }
  async function saveCategory(e) {
    e.preventDefault();
    try { await api.post('/categories', categoryForm); toast.success('Category added'); setCategoryForm({ name:'',description:'',image:'' }); refresh(); }
    catch (err) { toast.error(err.response?.data?.message || 'Unable to save category'); }
  }
  async function deleteCategory(category) {
    if (!window.confirm(`Delete ${category.name}?`)) return;
    try { await api.delete(`/categories/${category._id}`); toast.success('Category deleted'); refresh(); } catch (err) { toast.error(err.response?.data?.message || 'Unable to delete category'); }
  }
  async function updateEnquiry(id,status) { try { await api.patch(`/enquiries/${id}`,{status}); toast.success('Enquiry updated'); refresh(); } catch (err) { toast.error('Unable to update enquiry'); } }
  async function deleteEnquiry(id) { if (!window.confirm('Delete this enquiry?')) return; try { await api.delete(`/enquiries/${id}`); toast.success('Enquiry deleted'); refresh(); } catch (err) { toast.error('Unable to delete enquiry'); } }
  async function saveSettings(e) { e.preventDefault(); try { await api.put('/settings',settings); toast.success('Settings saved'); } catch (err) { toast.error(err.response?.data?.message || 'Unable to save settings'); } }

  const nav = [['overview','Overview',BarChart3],['products','Products',Boxes],['categories','Categories',FolderTree],['enquiries','Enquiries',Inbox],['settings','Business Settings',SettingsIcon]];
  const available = products.filter(p => p.isAvailable).length;

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar"><div className="admin-brand"><span>RJ</span><strong>Royal Jewellers</strong></div><nav>{nav.map(([id,label,Icon]) => <button className={tab===id?'active':''} key={id} onClick={()=>setTab(id)}><Icon />{label}{id==='enquiries' && enquiries.filter(q=>q.status==='new').length>0 && <b>{enquiries.filter(q=>q.status==='new').length}</b>}</button>)}</nav><button className="logout" onClick={async()=>{await logout();window.location.href='/admin/login'}}><LogOut />Logout</button></aside>
      <main className="admin-main">
        {tab==='overview' && <><header className="admin-heading"><div><p className="eyebrow">Dashboard</p><h1>Welcome, {admin.name}</h1></div></header><div className="stat-grid"><div><span>Total Products</span><strong>{products.length}</strong></div><div><span>Available</span><strong>{available}</strong></div><div><span>Unavailable</span><strong>{products.length-available}</strong></div><div><span>Enquiries</span><strong>{enquiries.length}</strong></div></div><div className="admin-panel"><h2>Recent Enquiries</h2>{enquiries.slice(0,5).map(q=><div className="recent-row" key={q._id}><span><strong>{q.customerName}</strong><small>{q.product?.name||'General enquiry'}</small></span><span className={`status ${q.status}`}>{q.status}</span></div>)}{!enquiries.length&&<p className="muted">No enquiries yet.</p>}</div></>}
        {tab==='products'&&<><header className="admin-heading"><div><p className="eyebrow">Inventory</p><h1>Products</h1></div></header><form className="admin-form" onSubmit={saveProduct}><h2>{editingProduct?'Edit Product':'Add Product'}</h2><div className="form-grid"><label>Product name<input required value={productForm.name} onChange={e=>setProductForm({...productForm,name:e.target.value})}/></label><label>SKU<input required value={productForm.SKU} onChange={e=>setProductForm({...productForm,SKU:e.target.value})}/></label><label>Category<select required value={productForm.category} onChange={e=>setProductForm({...productForm,category:e.target.value})}><option value="">Select</option>{categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select></label><label>Price (INR)<input type="number" min="0" value={productForm.price} onChange={e=>setProductForm({...productForm,price:e.target.value})}/></label><label>Metal type<input value={productForm.metalType} onChange={e=>setProductForm({...productForm,metalType:e.target.value})}/></label><label>Purity<input value={productForm.purity} onChange={e=>setProductForm({...productForm,purity:e.target.value})}/></label><label>Weight<input value={productForm.weight} onChange={e=>setProductForm({...productForm,weight:e.target.value})}/></label><label>Image URL<input placeholder="https://..." value={productForm.images[0]||''} onChange={e=>setProductForm({...productForm,images:e.target.value?[e.target.value]:[]})}/></label></div><label>Description<textarea value={productForm.description} onChange={e=>setProductForm({...productForm,description:e.target.value})}/></label><div className="check-row"><label><input type="checkbox" checked={productForm.isAvailable} onChange={e=>setProductForm({...productForm,isAvailable:e.target.checked})}/>Available</label><label><input type="checkbox" checked={productForm.isFeatured} onChange={e=>setProductForm({...productForm,isFeatured:e.target.checked})}/>Featured</label></div><button className="button gold">{editingProduct?'Save Changes':'Add Product'}</button></form><div className="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Status</th><th></th></tr></thead><tbody>{products.map(p=><tr key={p._id}><td><strong>{p.name}</strong><small>{p.SKU}</small></td><td>{p.category?.name}</td><td>{p.price?'₹'+p.price.toLocaleString('en-IN'):'On request'}</td><td><span className={p.isAvailable?'status active':'status'}>{p.isAvailable?'Available':'Unavailable'}</span></td><td><button onClick={()=>editProduct(p)}>Edit</button><button className="danger" onClick={()=>deleteProduct(p)}>Delete</button></td></tr>)}</tbody></table></div></>}
        {tab==='categories'&&<><header className="admin-heading"><div><p className="eyebrow">Catalogue</p><h1>Categories</h1></div></header><form className="admin-form" onSubmit={saveCategory}><h2>Add Category</h2><div className="form-grid"><label>Name<input required value={categoryForm.name} onChange={e=>setCategoryForm({...categoryForm,name:e.target.value})}/></label><label>Image URL<input value={categoryForm.image} onChange={e=>setCategoryForm({...categoryForm,image:e.target.value})}/></label></div><label>Description<textarea value={categoryForm.description} onChange={e=>setCategoryForm({...categoryForm,description:e.target.value})}/></label><button className="button gold"><Plus/>Add Category</button></form><div className="category-admin">{categories.map(c=><div key={c._id}><img src={c.image||'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=300&q=80'} alt=""/><strong>{c.name}</strong><button className="danger" onClick={()=>deleteCategory(c)}>Delete</button></div>)}</div></>}
        {tab==='enquiries'&&<><header className="admin-heading"><div><p className="eyebrow">Customers</p><h1>Enquiries</h1></div></header><div className="table-wrap"><table><thead><tr><th>Customer</th><th>Product</th><th>Message</th><th>Date</th><th>Status</th><th></th></tr></thead><tbody>{enquiries.map(q=><tr key={q._id}><td><strong>{q.customerName}</strong><small>{q.phone}</small><small>{q.email}</small></td><td>{q.product?.name||'General'}</td><td className="message-cell">{q.message}</td><td>{new Date(q.createdAt).toLocaleDateString('en-IN')}</td><td><select value={q.status} onChange={e=>updateEnquiry(q._id,e.target.value)}><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></td><td><button className="danger" onClick={()=>deleteEnquiry(q._id)}>Delete</button></td></tr>)}</tbody></table></div></>}
        {tab==='settings'&&<><header className="admin-heading"><div><p className="eyebrow">Configuration</p><h1>Business Settings</h1></div></header><form className="admin-form" onSubmit={saveSettings}><div className="form-grid"><label>Business name<input value={settings.businessName||''} onChange={e=>setSettings({...settings,businessName:e.target.value})}/></label><label>Tagline<input value={settings.tagline||''} onChange={e=>setSettings({...settings,tagline:e.target.value})}/></label><label>Logo URL<input value={settings.logo||''} onChange={e=>setSettings({...settings,logo:e.target.value})}/></label><label>Phone<input value={settings.phone||''} onChange={e=>setSettings({...settings,phone:e.target.value})}/></label><label>WhatsApp number<input value={settings.whatsappNumber||''} onChange={e=>setSettings({...settings,whatsappNumber:e.target.value})}/></label><label>Email<input type="email" value={settings.email||''} onChange={e=>setSettings({...settings,email:e.target.value})}/></label><label>Address<input value={settings.address||''} onChange={e=>setSettings({...settings,address:e.target.value})}/></label><label>Business hours<input value={settings.businessHours||''} onChange={e=>setSettings({...settings,businessHours:e.target.value})}/></label></div><h3>Social links</h3><div className="form-grid"><label>Instagram<input value={settings.socialLinks?.instagram||''} onChange={e=>setSettings({...settings,socialLinks:{...settings.socialLinks,instagram:e.target.value}})}/></label><label>Facebook<input value={settings.socialLinks?.facebook||''} onChange={e=>setSettings({...settings,socialLinks:{...settings.socialLinks,facebook:e.target.value}})}/></label><label>YouTube<input value={settings.socialLinks?.youtube||''} onChange={e=>setSettings({...settings,socialLinks:{...settings.socialLinks,youtube:e.target.value}})}/></label></div><button className="button gold">Save Settings</button></form></>}
      </main>
    </div>
  );
}
