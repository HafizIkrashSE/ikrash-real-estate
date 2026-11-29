import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, Menu, Moon, Search, Sun, X } from 'lucide-react';

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const [searchTerm, setSearchTerm] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => window.localStorage.getItem('theme') || 'light');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setSearchTerm(new URLSearchParams(location.search).get('searchTerm') || '');
    setMenuOpen(false);
  }, [location.search, location.pathname]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('theme', theme);
  }, [theme]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('searchTerm', searchTerm.trim());
    navigate(`/search${params.size ? `?${params.toString()}` : ''}`);
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand" aria-label="Ikrash Real Estate home">
          <span className="brand-mark">i.</span>
          <span>
            <span className="brand-name">IKRASH <span>REAL ESTATE</span></span>
            <span className="brand-caption">Find your place</span>
          </span>
        </Link>

        <form className="header-search" onSubmit={handleSubmit}>
          <Search size={17} aria-hidden="true" />
          <input
            aria-label="Search properties"
            placeholder="Search by location or keyword"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <button type="submit" aria-label="Submit search"><ArrowRight size={16} /></button>
        </form>

        <nav className="header-nav" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/search">Properties</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>

        <div className="header-actions">
          <button className="theme-toggle" type="button" onClick={() => setTheme((current) => current === 'light' ? 'dark' : 'light')} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <Link to={currentUser ? '/profile' : '/sign-in'} className="avatar-link" aria-label={currentUser ? 'Your profile' : 'Sign in'}>
            {currentUser?.avatar ? (
              <img src={currentUser.avatar} alt="" />
            ) : (
              <span className="brand-mark" style={{ width: 38, height: 38, fontSize: 14 }}>
                {currentUser?.username?.[0]?.toUpperCase() || '↗'}
              </span>
            )}
          </Link>
          <button className="mobile-menu-button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/search">Explore properties</NavLink>
          <NavLink to="/about">About Ikrash Real Estate</NavLink>
          <NavLink to={currentUser ? '/profile' : '/sign-in'}>{currentUser ? 'My profile' : 'Sign in / Create account'}</NavLink>
        </nav>
      )}
    </header>
  );
}
