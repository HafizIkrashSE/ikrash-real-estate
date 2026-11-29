
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowRight, Building2, LogOut, Plus, Save, Trash2, UserRound, Camera,
} from 'lucide-react';

import {
  deleteUserFailure, deleteUserStart, deleteUserSuccess,
  signOutUserFailure, signOutUserStart, signOutUserSuccess,
  updateUserFailure, updateUserStart, updateUserSuccess,
} from '../redux/user/userSlice';

export default function Profile() {
  const { currentUser, loading, error } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({ username: '', email: '', password: '', avatar: '' });
  const [message, setMessage] = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const [avatarMessage, setAvatarMessage] = useState('');
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [userListings, setUserListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [listingsError, setListingsError] = useState('');

  // Load profile data
  useEffect(() => {
    if (!currentUser) return;
    setFormData({
      username: currentUser.username || '',
      email: currentUser.email || '',
      password: '',
      avatar: currentUser.avatar || '',
    });
    setAvatarLoadError(false);
  }, [currentUser]);

  // Fetch user's listings
  useEffect(() => {
    if (!currentUser?._id) {
      setListingsLoading(false);
      return;
    }

    let active = true;
    setListingsLoading(true);
    setListingsError('');

    fetch(`/api/user/listings/${currentUser._id}`, { credentials: 'include' })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || data.success === false) throw new Error(data.message || 'Could not load your listings.');
        return data;
      })
      .then((data) => {
        if (active) setUserListings(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setListingsError(err.message);
      })
      .finally(() => {
        if (active) setListingsLoading(false);
      });

    return () => { active = false; };
  }, [currentUser?._id]);

  // Upload profile photo to Cloudinary
  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setAvatarError('');
    setAvatarMessage('');

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setAvatarError('Please select a JPG, PNG, or WEBP image.');
      event.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Image must be smaller than 2 MB.');
      event.target.value = '';
      return;
    }

    try {
      setAvatarUploading(true);

      const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
      const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
      if (!cloudName || !preset) throw new Error('Cloudinary configuration is missing. Check your client/.env file.');

      const body = new window.FormData();
      body.append('file', file);
      body.append('upload_preset', preset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: 'POST', body }
      );

      const data = await response.json();
      if (!response.ok || !data.secure_url) {
        throw new Error(data.error?.message || 'Image upload failed.');
      }

      setFormData((prev) => ({ ...prev, avatar: data.secure_url }));
      setAvatarLoadError(false);
      setAvatarMessage('Photo uploaded successfully! Click Save Profile to save it.');
    } catch (err) {
      setAvatarError(err.message);
    } finally {
      setAvatarUploading(false);
      event.target.value = '';
    }
  };

  // Update profile
  const handleUpdate = async (event) => {
    event.preventDefault();
    setMessage('');
    setAvatarError('');
    dispatch(updateUserStart());

    try {
      const payload = Object.fromEntries(
        Object.entries(formData).filter(([key, value]) => key !== 'password' || value)
      );

      const response = await fetch(`/api/user/update/${currentUser._id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok || data.success === false) throw new Error(data.message || 'Could not update your profile.');

      dispatch(updateUserSuccess(data));
      setFormData((prev) => ({ ...prev, password: '' }));
      setMessage('Your profile has been updated.');
      setAvatarMessage('');
    } catch (err) {
      dispatch(updateUserFailure(err.message));
    }
  };

  // Sign out
  const handleSignOut = async () => {
    dispatch(signOutUserStart());
    try {
      const response = await fetch('/api/auth/signout', { credentials: 'include' });
      if (!response.ok) throw new Error('Could not sign out. Please try again.');
      dispatch(signOutUserSuccess());
      navigate('/sign-in');
    } catch (err) {
      dispatch(signOutUserFailure(err.message));
    }
  };

  // Delete account
  const handleDeleteAccount = async () => {
    if (!window.confirm('Delete your account? This action cannot be undone.')) return;

    dispatch(deleteUserStart());
    try {
      const response = await fetch(`/api/user/delete/${currentUser._id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await response.json();

      if (!response.ok || data.success === false) throw new Error(data.message || 'Could not delete your account.');

      dispatch(deleteUserSuccess());
      navigate('/');
    } catch (err) {
      dispatch(deleteUserFailure(err.message));
    }
  };

  // Delete property listing
  const handleDeleteListing = async (listingId) => {
    if (!window.confirm('Delete this property listing?')) return;

    try {
      const response = await fetch(`/api/listing/delete/${listingId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await response.json();

      if (!response.ok || data.success === false) throw new Error(data.message || 'Could not delete this listing.');

      setUserListings((prev) => prev.filter((item) => item._id !== listingId));
    } catch (err) {
      setListingsError(err.message);
    }
  };

  return (
    <main className="profile-panel">
      <div style={{ marginBottom: 24 }}>
        <span className="section-kicker">Your account</span>
        <h1 className="page-title">Profile & listings</h1>
        <p className="page-subtitle">Keep your details up to date and manage your property listings in one place.</p>
      </div>

      {/* Profile */}
      <section className="profile-card">
        <div className="profile-photo-control">
          <input
            type="file"
            ref={fileInputRef}
            accept="image/png,image/jpeg,image/webp"
            hidden
            onChange={handleAvatarChange}
          />

          {formData.avatar && !avatarLoadError ? (
            <img
              className="profile-avatar"
              src={formData.avatar}
              alt="Profile"
              onError={() => setAvatarLoadError(true)}
            />
          ) : (
            <div className="profile-avatar"><UserRound size={34} /></div>
          )}

          <button
            type="button"
            className="btn-outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={avatarUploading}
            style={{ marginTop: 12 }}
          >
            <Camera size={16} />
            {avatarUploading ? 'Uploading...' : 'Change profile photo'}
          </button>

          <p className="page-subtitle" style={{ marginTop: 8 }}>JPG, PNG or WEBP. Maximum size: 2 MB.</p>
          {avatarError && <p className="form-error" role="alert">{avatarError}</p>}
          {avatarMessage && <p className="form-success" role="status">{avatarMessage}</p>}
        </div>

        <form onSubmit={handleUpdate}>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                minLength={3}
                required
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="form-field form-span-2">
              <label htmlFor="password">New password (leave blank to keep current password)</label>
              <input
                id="password"
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="At least 8 characters"
              />
            </div>
          </div>

          {error && <div className="form-error" role="alert">{error}</div>}
          {message && <div className="form-success" role="status">{message}</div>}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
            <button className="btn-primary" type="submit" disabled={loading || avatarUploading}>
              <Save size={16} /> {loading ? 'Saving…' : 'Save profile'}
            </button>

            <Link to="/create-listing" className="btn-outline"><Plus size={16} /> Add property</Link>

            <button className="btn-outline" type="button" onClick={handleSignOut}>
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </form>

        <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid #e6e9e6' }}>
          <button
            type="button"
            onClick={handleDeleteAccount}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: 0, border: 0, background: 'transparent', color: '#a23b35', fontSize: 12, fontWeight: 750 }}
          >
            <Trash2 size={15} /> Delete account
          </button>
        </div>
      </section>

      {/* Property listings */}
      <section style={{ marginTop: 38 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 15, marginBottom: 15 }}>
          <div>
            <span className="section-kicker">Property dashboard</span>
            <h2 style={{ margin: '6px 0 0', fontSize: 24, letterSpacing: '-.8px' }}>Your listings</h2>
          </div>
          <Link to="/create-listing" className="text-link">Create listing <ArrowRight size={15} /></Link>
        </div>

        <div className="profile-card">
          {listingsLoading ? (
            <p className="page-subtitle">Loading your listings…</p>
          ) : listingsError ? (
            <p className="form-error">{listingsError}</p>
          ) : userListings.length === 0 ? (
            <div className="empty-state">
              <Building2 size={26} style={{ margin: '0 auto 12px', color: '#b08b4d' }} />
              <strong>You have not published a property yet.</strong>
              <p>Create your first listing to make it visible in the marketplace.</p>
              <Link to="/create-listing" className="btn-primary" style={{ marginTop: 12 }}>
                <Plus size={16} /> Create your first listing
              </Link>
            </div>
          ) : (
            userListings.map((listing) => (
              <div className="profile-listing-row" key={listing._id}>
                <Link to={`/listing/${listing._id}`}>
                  <img
                    src={listing.imageUrls?.[0] || 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=300&q=80'}
                    alt={listing.name}
                  />
                </Link>

                <div>
                  <h4><Link to={`/listing/${listing._id}`}>{listing.name}</Link></h4>
                  <p>{listing.address} · Rs. {Number(listing.regularPrice || 0).toLocaleString('en-PK')}</p>
                </div>

                <Link to={`/update-listing/${listing._id}`} className="text-link">Edit</Link>
                <button type="button" onClick={() => handleDeleteListing(listing._id)}>Delete</button>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
