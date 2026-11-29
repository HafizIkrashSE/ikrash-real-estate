import { BedDouble, Bath, MapPin, ParkingCircle, Sofa, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const fallbackImage = 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80';

export default function ListingItem({ listing }) {
  const price = Number(listing.offer ? listing.discountPrice : listing.regularPrice) || 0;
  const formattedPrice = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(price);

  return (
    <article className="listing-card">
      <Link to={`/listing/${listing._id}`} aria-label={`View ${listing.name}`}>
        <div className="listing-image-wrap">
          <img
            className="listing-image"
            src={listing.imageUrls?.[0] || fallbackImage}
            alt={listing.name || 'Property'}
            loading="lazy"
            onError={(event) => { event.currentTarget.src = fallbackImage; }}
          />
          <span className="listing-badge">{listing.offer ? 'Special offer' : listing.type === 'rent' ? 'For rent' : 'For sale'}</span>
        </div>
        <div className="listing-body">
          <div className="listing-price">
            Rs. {formattedPrice}
            {listing.type === 'rent' && <small>/ month</small>}
            <ArrowUpRight size={17} style={{ marginLeft: 'auto', color: '#8a989d' }} />
          </div>
          <h3 className="listing-title">{listing.name}</h3>
          <div className="listing-address"><MapPin size={14} /> <span>{listing.address || 'Location not provided'}</span></div>
          <p className="listing-description">{listing.description}</p>
          <div className="listing-features">
            <span><BedDouble size={15} /> {listing.bedrooms || 0} beds</span>
            <span><Bath size={15} /> {listing.bathrooms || 0} baths</span>
            {listing.parking && <span><ParkingCircle size={15} /> Parking</span>}
            {listing.furnished && <span><Sofa size={15} /> Furnished</span>}
          </div>
        </div>
      </Link>
    </article>
  );
}
