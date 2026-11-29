import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, BadgeCheck, Building2, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import ListingItem from '../components/ListingItem';

const sectionAnimation = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
};

export default function Home() {
  const [offerListings, setOfferListings] = useState([]);
  const [saleListings, setSaleListings] = useState([]);
  const [rentListings, setRentListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [type, setType] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const fetchListings = async () => {
      try {
        const [offersRes, rentRes, saleRes] = await Promise.all([
          fetch('/api/listing/get?offer=true&limit=3'),
          fetch('/api/listing/get?type=rent&limit=3'),
          fetch('/api/listing/get?type=sale&limit=3'),
        ]);
        const [offers, rent, sale] = await Promise.all([offersRes.json(), rentRes.json(), saleRes.json()]);
        if (!active) return;
        setOfferListings(Array.isArray(offers) ? offers : []);
        setRentListings(Array.isArray(rent) ? rent : []);
        setSaleListings(Array.isArray(sale) ? sale : []);
      } catch (error) {
        console.error('Unable to load property listings:', error);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchListings();
    return () => { active = false; };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('searchTerm', searchTerm.trim());
    if (type !== 'all') params.set('type', type);
    navigate(`/search${params.size ? `?${params.toString()}` : ''}`);
  };

  const renderSection = (title, subtitle, listings, href, kicker) => (
    <motion.section className="section" variants={sectionAnimation} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
      <div className="section-heading">
        <div>
          <span className="section-kicker">{kicker}</span>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <Link to={href} className="text-link">Explore all <ArrowRight size={16} /></Link>
      </div>
      {listings.length > 0 ? (
        <div className="listing-grid">
          {listings.map((listing) => <ListingItem key={listing._id} listing={listing} />)}
        </div>
      ) : (
        <div className="empty-state">
          <Building2 size={28} style={{ margin: '0 auto 12px', color: '#b08b4d' }} />
          <strong>{loading ? 'Finding properties for you…' : 'New properties are on the way'}</strong>
          <p style={{ marginBottom: 0, fontSize: 12 }}>Explore the marketplace or sign in to publish your own listing.</p>
        </div>
      )}
    </motion.section>
  );

  return (
    <main className="home-page">
      <div className="hero-shell">
        <motion.section className="hero" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }}>
          <div className="hero-content">
            <span className="eyebrow">A better way to find home</span>
            <h1>Spaces that fit<br />your <em>next chapter.</em></h1>
            <p className="hero-copy">Explore thoughtfully selected homes, discover your next address, and make your property journey feel simple from the very first search.</p>
            <div className="hero-actions">
              <Link to="/search" className="btn-primary">Explore properties <ArrowRight size={16} /></Link>
              <Link to="/sign-up" className="btn-secondary">List your property</Link>
            </div>
            <div className="hero-trust">
              <span><BadgeCheck size={16} /> Curated listings</span>
              <span><ShieldCheck size={16} /> Straightforward search</span>
              <span><MapPin size={16} /> Local discovery</span>
            </div>
          </div>
        </motion.section>

        <motion.form className="search-panel" onSubmit={handleSearch} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.5 }}>
          <div className="search-field">
            <label htmlFor="home-search">Location or keyword</label>
            <input id="home-search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="e.g. DHA, Lahore" />
          </div>
          <div className="search-field">
            <label htmlFor="home-type">I&apos;m looking to</label>
            <select id="home-type" value={type} onChange={(event) => setType(event.target.value)}>
              <option value="all">Buy or rent</option>
              <option value="sale">Buy a home</option>
              <option value="rent">Rent a home</option>
            </select>
          </div>
          <div className="search-field">
            <label>Our focus</label>
            <span style={{ fontSize: 13, fontWeight: 650 }}>Homes & apartments</span>
          </div>
          <button className="btn-primary" type="submit"><Sparkles size={16} /> Find a home</button>
        </motion.form>
      </div>

      <div className="section" style={{ paddingBottom: 0 }}>
        <div className="stats-strip">
          <div className="stat"><strong>01</strong><span>Search with clarity</span></div>
          <div className="stat"><strong>02</strong><span>Compare your options</span></div>
          <div className="stat"><strong>03</strong><span>Connect with owners</span></div>
          <div className="stat"><strong>04</strong><span>Make your next move</span></div>
        </div>
      </div>

      {renderSection('Properties with special offers', 'Explore listings with reduced prices and attractive offers.', offerListings, '/search?offer=true', 'Worth a closer look')}
      {renderSection('Homes available to rent', 'Find a place that works for your everyday life.', rentListings, '/search?type=rent', 'Flexible living')}
      {renderSection('Properties available to buy', 'Discover a place to call your own or your next investment.', saleListings, '/search?type=sale', 'Make it yours')}

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="cta-band">
          <div>
            <span className="section-kicker">Your next move starts here</span>
            <h2>Have a property to share?</h2>
            <p>Create an account and publish a listing in just a few steps.</p>
          </div>
          <Link to="/profile" className="btn-primary">Get started <ArrowRight size={16} /></Link>
        </div>
      </section>
    </main>
  );
}
