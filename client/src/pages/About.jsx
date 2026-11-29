import { Link } from 'react-router-dom';
import { ArrowRight, Compass, HeartHandshake, House, ShieldCheck } from 'lucide-react';

export default function About() {
  return (
    <main>
      <section className="hero-shell">
        <div className="hero" style={{ minHeight: 400 }}>
          <div className="hero-content">
            <span className="eyebrow">About Ikrash Real Estate</span>
            <h1>Property search,<br /><em>made more human.</em></h1>
            <p className="hero-copy">A straightforward place to explore homes, share property listings, and take the next step with confidence.</p>
            <div className="hero-actions"><Link className="btn-primary" to="/search">Explore properties <ArrowRight size={16} /></Link></div>
          </div>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 24 }}>
        <div className="section-heading">
          <div><span className="section-kicker">Our approach</span><h2>Good decisions start<br />with a clearer view.</h2></div>
          <p style={{ maxWidth: 390 }}>Ikrash Real Estate helps people find properties, review useful details, and contact listing owners from any device.</p>
        </div>
        <div className="listing-grid">
          <article className="listing-card" style={{ padding: 25 }}>
            <Compass size={25} color="#b08b4d" />
            <h3 className="listing-title">Explore simply</h3>
            <p className="page-subtitle">Search and filter property listings by type, features, and keywords.</p>
          </article>
          <article className="listing-card" style={{ padding: 25 }}>
            <ShieldCheck size={25} color="#b08b4d" />
            <h3 className="listing-title">Own your listings</h3>
            <p className="page-subtitle">Create an account to publish and manage your own property listings.</p>
          </article>
          <article className="listing-card" style={{ padding: 25 }}>
            <HeartHandshake size={25} color="#b08b4d" />
            <h3 className="listing-title">Connect directly</h3>
            <p className="page-subtitle">Find contact details for property owners and send an enquiry by email.</p>
          </article>
        </div>
        <div className="cta-band" style={{ marginTop: 35 }}>
          <div><h2>Ready to find your next place?</h2><p>Start exploring available properties today.</p></div>
          <Link to="/search" className="btn-primary">Browse listings <House size={16} /></Link>
        </div>
      </section>
    </main>
  );
}
