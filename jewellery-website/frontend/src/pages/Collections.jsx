import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function Collections() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get('search') || '');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data)).catch(() => {});
    api.get('/settings').then(res => setSettings(res.data)).catch(() => {});
  }, []);
  useEffect(() => {
    setLoading(true);
    const category = params.get('category');
    const sort = params.get('sort');
    const query = new URLSearchParams({ page, limit: 12 });
    if (category) query.set('category', category);
    if (search) query.set('search', search);
    if (sort) query.set('sort', sort);
    api.get(`/products?${query}`).then(res => { setProducts(res.data.items); setPages(res.data.pages || 1); }).catch(() => setProducts([])).finally(() => setLoading(false));
  }, [params, page, search]);

  const categoryName = params.get('category') || '';
  const categoryOptions = useMemo(() => categories, [categories]);

  function setFilter(value) {
    setPage(1);
    if (value) setParams({ category: value }); else setParams({});
  }
  function setSort(value) {
    const next = new URLSearchParams(params);
    if (value) next.set('sort', value); else next.delete('sort');
    setParams(next);
  }

  return (
    <div className="catalogue page-shell">
      <header className="page-heading"><p className="eyebrow">Our Collections</p><h1>{categoryName || 'All Jewellery'}</h1></header>
      <div className="toolbar">
        <label className="search-box"><Search /><span className="sr-only">Search products</span><input value={search} onChange={e => { setPage(1); setSearch(e.target.value); }} placeholder="Search the collection" /></label>
        <div className="filters">
          <select value={categoryName} onChange={e => setFilter(e.target.value)} aria-label="Filter by category">
            <option value="">All categories</option>
            {categoryOptions.map(category => <option value={category.name} key={category._id}>{category.name}</option>)}
          </select>
          <select value={params.get('sort') || ''} onChange={e => setSort(e.target.value)} aria-label="Sort products">
            <option value="">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option>
          </select>
        </div>
      </div>
      {loading ? <div className="loading-grid">{[1,2,3,4,5,6].map(i => <div className="skeleton" key={i}/>)}</div> :
        products.length ? <div className="product-grid">{products.map(product => <ProductCard key={product._id} product={product} settings={settings} />)}</div> :
        <div className="empty-state"><h2>No pieces found</h2><p>Try another search or browse the complete collection.</p><button className="button outline" onClick={() => { setSearch(''); setFilter(''); }}>Clear filters</button></div>}
      {pages > 1 && <div className="pagination"><button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {pages}</span><button disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button></div>}
    </div>
  );
}
