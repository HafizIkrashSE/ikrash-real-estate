import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <Link to="/" className="brand">
            <span className="brand-mark" style={{ background: '#d5b579', color: '#142d3a' }}>i.</span>
            <span>
              <span className="brand-name" style={{ color: '#fff' }}>IKRASH <span>REAL ESTATE</span></span>
              <span className="brand-caption" style={{ color: '#9aadb3' }}>Find your place</span>
            </span>
          </Link>
          <p>A clearer way to discover property. Explore homes, compare your options, and connect with people behind the listings.</p>
        </div>
        <div>
          <div className="footer-title">Explore</div>
          <div className="footer-links">
            <Link to="/search">All properties</Link>
            <Link to="/search?type=sale">Homes for sale</Link>
            <Link to="/search?type=rent">Homes for rent</Link>
          </div>
        </div>
        <div>
          <div className="footer-title">Get started</div>
          <div className="footer-links">
            <Link to="/sign-up">Create an account <ArrowUpRight size={13} style={{ display: 'inline' }} /></Link>
            <Link to="/profile">Manage your listings</Link>
            <Link to="/about">About Ikrash Real Estate</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} Ikrash Real Estate. Property search made clear.</div>
    </footer>
  );
}
