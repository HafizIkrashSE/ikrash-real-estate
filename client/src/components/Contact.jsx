
import { useEffect, useState } from 'react';

export default function Contact({ listing }) {
  const [landlord, setLandlord] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLandlord = async () => {
      try {
       const ownerId = listing.userRef?._id || listing.userRef;
       const res = await fetch(`/api/user/${ownerId}`);
       const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || 'Could not load owner details.');
        }

        setLandlord(data);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchLandlord();
  }, [listing.userRef]);
const handleEmail = () => {
  const subject = encodeURIComponent(`Regarding ${listing.name}`);
  const body = encodeURIComponent(message);

  window.location.href = `mailto:${landlord.email}?subject=${subject}&body=${body}`;
};

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  if (!landlord) {
    return <p>Loading owner details...</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <p>
        Contact <strong>{landlord.username}</strong> about{' '}
        <strong>{listing.name}</strong>
      </p>

      <textarea
        rows="3"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Enter your message here..."
        className="w-full border p-3 rounded-lg"
      />

      <button
        type="button"
        onClick={handleEmail}
        disabled={!message.trim() || !landlord.email}
        className="bg-slate-700 text-white p-3 rounded-lg hover:opacity-95 disabled:opacity-50"
      >
        Contact Property Owner
      </button>
    </div>
  );
}
