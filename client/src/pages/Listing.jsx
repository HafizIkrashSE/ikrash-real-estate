
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  CheckCircle2,
  Copy,
  MapPin,
  ParkingCircle,
  Share2,
  Sofa,
} from 'lucide-react';
import Contact from '../components/Contact';

const fallbackImage =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80';

export default function Listing() {
  const { listingId } = useParams();
  const { currentUser } = useSelector((state) => state.user);

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [showContact, setShowContact] = useState(false);

  // Fetch property details
  useEffect(() => {
    let active = true;

    const fetchListing = async () => {
      try {
        setLoading(true);
        setErrorMessage('');
        setShowContact(false);

        const res = await fetch(`/api/listing/get/${listingId}`);
        const data = await res.json();

        if (!res.ok || data.success === false) {
          throw new Error(data.message || 'Property not found.');
        }

        if (active) setListing(data);
      } catch (error) {
        if (active) setErrorMessage(error.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchListing();

    return () => {
      active = false;
    };
  }, [listingId]);

  // Copy property link
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return <main className="page-wrap">Loading property details...</main>;
  }

  if (errorMessage || !listing) {
    return (
      <main className="page-wrap">
        <div className="empty-state">
          {errorMessage || 'Property not found.'}
          <p>
            <Link className="text-link" to="/search">
              Back to properties
            </Link>
          </p>
        </div>
      </main>
    );
  }

  const images = listing.imageUrls?.length
    ? listing.imageUrls
    : [fallbackImage];

  const price = Number(
    listing.offer ? listing.discountPrice : listing.regularPrice
  ) || 0;

  const ownerId = String(listing.userRef?._id || listing.userRef);
  const currentUserId = String(currentUser?._id);
  const isOwner = currentUser && ownerId === currentUserId;

  return (
    <main>
      {/* Back Button */}
      <div className="page-wrap" style={{ paddingBottom: 0 }}>
        <Link to="/search" className="text-link">
          <ArrowLeft size={15} /> Back to properties
        </Link>
      </div>

      {/* Property Images */}
      <div className="detail-gallery">
        {images.map((url, index) => (
          <img
            key={`${url}-${index}`}
            src={url}
            alt={`${listing.name} view ${index + 1}`}
            onError={(event) => {
              event.currentTarget.src = fallbackImage;
            }}
          />
        ))}
      </div>

      <div className="detail-content">
        <section className="detail-main">
          {/* Property Type */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 9,
            }}
          >
            <span
              className="listing-badge"
              style={{
                position: 'static',
                background: '#e8eee9',
              }}
            >
              {listing.type === 'rent' ? 'For rent' : 'For sale'}
            </span>

            {listing.offer && (
              <span
                className="listing-badge"
                style={{
                  position: 'static',
                  background: '#f7efdf',
                  color: '#8a672f',
                }}
              >
                Special offer
              </span>
            )}
          </div>

          <h1>{listing.name}</h1>

          <div className="listing-address" style={{ fontSize: 13 }}>
            <MapPin size={16} /> {listing.address}
          </div>

          <div className="detail-price">
            Rs. {price.toLocaleString('en-PK')}
            {listing.type === 'rent' && (
              <small
                style={{
                  color: '#7b898e',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                / month
              </small>
            )}
          </div>

          {/* Property Features */}
          <div className="detail-meta">
            <span>
              <BedDouble size={16} /> {listing.bedrooms} bedrooms
            </span>
            <span>
              <Bath size={16} /> {listing.bathrooms} bathrooms
            </span>
            <span>
              <ParkingCircle size={16} />
              {listing.parking ? 'Parking available' : 'No parking'}
            </span>
            <span>
              <Sofa size={16} />
              {listing.furnished ? 'Furnished' : 'Unfurnished'}
            </span>
          </div>

          {/* Description */}
          <h2 style={{ fontSize: 20, letterSpacing: '-.5px' }}>
            About this property
          </h2>

          <p className="detail-description">{listing.description}</p>

          {/* Share Property */}
          <button
            className="btn-outline"
            onClick={copyLink}
            style={{ marginTop: 15 }}
          >
            <Share2 size={16} />
            {copied ? (
              <>
                <CheckCircle2 size={15} /> Link copied
              </>
            ) : (
              <>
                <Copy size={15} /> Share property
              </>
            )}
          </button>
        </section>

        {/* Contact Owner */}
        <aside className="contact-card">
          <h3>Interested in this property?</h3>

          <p>
            Get in touch with the listing owner to ask a question or arrange a
            viewing.
          </p>

          {isOwner && (
            <p>This is your listing. You can manage it from your profile.</p>
          )}

          {!currentUser ? (
            <Link
              className="btn-primary"
              style={{ width: '100%', marginTop: 12 }}
              to="/sign-in"
            >
              Sign in to contact
            </Link>
          ) : !showContact ? (
            <button
              className="btn-primary"
              style={{ width: '100%', marginTop: 12 }}
              onClick={() => setShowContact(true)}
            >
              Contact Owner
            </button>
          ) : (
            <>
              <Contact listing={listing} />

              <button
                className="btn-outline"
                style={{ width: '100%', marginTop: 10 }}
                onClick={() => setShowContact(false)}
              >
                Close Contact Form
              </button>
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
