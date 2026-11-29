import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search as SearchIcon, SlidersHorizontal } from 'lucide-react';
import ListingItem from '../components/ListingItem';

const defaultFilters = {
  searchTerm: '', type: 'all', parking: false, furnished: false, offer: false,
  sort: 'createdAt', order: 'desc',
};

export default function Search() {
  const location = useLocation();
  const navigate = useNavigate();
  const [filters, setFilters] = useState(defaultFilters);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setFilters({
      searchTerm: params.get('searchTerm') || '',
      type: params.get('type') || 'all',
      parking: params.get('parking') === 'true',
      furnished: params.get('furnished') === 'true',
      offer: params.get('offer') === 'true',
      sort: params.get('sort') || 'createdAt',
      order: params.get('order') || 'desc',
    });

    const fetchListings = async () => {
      setLoading(true);
      setErrorMessage('');
      try {
        const response = await fetch(`/api/listing/get?${params.toString()}`);
        const data = await response.json();
        if (!response.ok || data.success === false) throw new Error(data.message || 'Unable to load properties.');
        setListings(Array.isArray(data) ? data : []);
        setShowMore(Array.isArray(data) && data.length >= 9);
      } catch (error) {
        setErrorMessage(error.message || 'Unable to load properties.');
        setListings([]);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, [location.search]);

  const updateFilter = (key, value) => setFilters((previous) => ({ ...previous, [key]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '' && value !== false && !(key === 'type' && value === 'all')) params.set(key, String(value));
    });
    navigate(`/search${params.size ? `?${params.toString()}` : ''}`);
  };

  const loadMore = async () => {
    try {
      const params = new URLSearchParams(location.search);
      params.set('startIndex', String(listings.length));
      const response = await fetch(`/api/listing/get?${params.toString()}`);
      const data = await response.json();
      if (!response.ok || !Array.isArray(data)) throw new Error(data.message || 'Could not load more listings.');
      setListings((previous) => [...previous, ...data]);
      setShowMore(data.length >= 9);
    } catch (error) {
      setErrorMessage(error.message || 'Could not load more listings.');
    }
  };

  return (
    <main>
      <div className="page-wrap" style={{ paddingBottom: 20 }}>
        <span className="section-kicker">Find your next place</span>
        <h1 className="page-title">Explore properties</h1>
        <p className="page-subtitle">Use the filters to narrow down homes that match your needs.</p>
      </div>
      <div className="search-layout" style={{ paddingTop: 10 }}>
        <aside className="filter-panel">
          <h2><SlidersHorizontal size={18} style={{ display: 'inline', marginRight: 8 }} /> Refine search</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="searchTerm">Keyword or location</label>
              <input id="searchTerm" value={filters.searchTerm} onChange={(event) => updateFilter('searchTerm', event.target.value)} placeholder="e.g. Lahore, apartment" />
            </div>
            <div className="filter-group">
              <label>Property type</label>
              {[
                ['all', 'Buy or rent'], ['sale', 'For sale'], ['rent', 'For rent'],
              ].map(([value, label]) => (
                <label className="filter-option" key={value}>
                  <input type="radio" name="type" value={value} checked={filters.type === value} onChange={() => updateFilter('type', value)} /> {label}
                </label>
              ))}
            </div>
            <div className="filter-group">
              <label>Preferences</label>
              {[
                ['offer', 'Special offers'], ['parking', 'Parking available'], ['furnished', 'Furnished'],
              ].map(([key, label]) => (
                <label className="filter-option" key={key}>
                  <input type="checkbox" checked={filters[key]} onChange={(event) => updateFilter(key, event.target.checked)} /> {label}
                </label>
              ))}
            </div>
            <div className="form-field">
              <label htmlFor="sort">Sort by</label>
              <select id="sort" value={`${filters.sort}_${filters.order}`} onChange={(event) => {
                const [sort, order] = event.target.value.split('_');
                setFilters((previous) => ({ ...previous, sort, order }));
              }}>
                <option value="createdAt_desc">Newest first</option>
                <option value="createdAt_asc">Oldest first</option>
                <option value="regularPrice_asc">Price: low to high</option>
                <option value="regularPrice_desc">Price: high to low</option>
              </select>
            </div>
            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: 22 }}><SearchIcon size={16} /> Apply filters</button>
          </form>
        </aside>

        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 15, marginBottom: 20 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 20, letterSpacing: '-.5px' }}>Available properties</h2>
              <p style={{ margin: '5px 0 0', color: '#7b898e', fontSize: 12 }}>{loading ? 'Searching…' : `${listings.length} result${listings.length === 1 ? '' : 's'} loaded`}</p>
            </div>
          </div>
          {errorMessage && <div className="form-error" role="alert">{errorMessage}</div>}
          {loading ? <div className="empty-state">Finding properties…</div> : listings.length ? (
            <div className="listing-grid">{listings.map((listing) => <ListingItem key={listing._id} listing={listing} />)}</div>
          ) : (
            <div className="empty-state">
              <SearchIcon size={27} style={{ margin: '0 auto 12px', color: '#b08b4d' }} />
              <strong>No properties matched your search</strong>
              <p>Try another keyword or remove one of the filters.</p>
              <button className="btn-outline" style={{ marginTop: 12 }} onClick={() => navigate('/search')}>Clear filters</button>
            </div>
          )}
          {showMore && <div style={{ textAlign: 'center', marginTop: 25 }}><button className="btn-outline" onClick={loadMore}>Load more properties</button></div>}
        </section>
      </div>
    </main>
  );
}
