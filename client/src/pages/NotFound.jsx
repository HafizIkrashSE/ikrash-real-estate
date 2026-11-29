import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="page-wrap" style={{ textAlign: 'center', minHeight: '55vh', display: 'grid', placeContent: 'center' }}>
      <p className="section-kicker">404 · Page not found</p>
      <h1 className="page-title">This address doesn&apos;t exist.</h1>
      <p className="page-subtitle">The page may have moved, or the link may be incorrect.</p>
      <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 12, marginTop: 15 }}>
        <Link to="/" className="btn-primary"><Home size={16} /> Back home</Link>
        <Link to="/search" className="btn-outline"><Search size={16} /> Browse properties</Link>
      </div>
    </main>
  );
}
