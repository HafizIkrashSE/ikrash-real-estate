
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowLeft, ImagePlus, X, Loader2 } from 'lucide-react';

const initialForm = {
  name: '',
  description: '',
  address: '',
  type: 'rent',
  bedrooms: 1,
  bathrooms: 1,
  regularPrice: 500,
  discountPrice: 0,
  furnished: false,
  parking: false,
  offer: false,
  imageUrls: [],
  imageAssets: [],
};

const fields = [
  ['Property Name', 'name', 'text'],
  ['Address', 'address', 'text'],
  ['Regular Price', 'regularPrice', 'number'],
  ['Discount Price', 'discountPrice', 'number'],
  ['Bedrooms', 'bedrooms', 'number'],
  ['Bathrooms', 'bathrooms', 'number'],
];

const MAX_IMAGES = 6;
const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ListingForm() {
  const { currentUser } = useSelector((state) => state.user);
  const { listingId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState('');

  const savedImages = useRef(new Set());

  // Load existing listing when editing
  useEffect(() => {
    if (!listingId) return;

    const fetchListing = async () => {
      try {
        setLoading(true);

        const res = await fetch(`/api/listing/get/${listingId}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data.message || 'Failed to load listing');

        const assets = data.imageAssets || [];

        savedImages.current = new Set(
          assets.map((image) => image.public_id)
        );

        setFormData({
          ...initialForm,
          ...data,
          imageUrls: data.imageUrls || [],
          imageAssets: assets,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [listingId]);

  // Handle text fields and checkboxes
  const handleChange = (e) => {
    const { id, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [id]: type === 'checkbox' ? checked : value,
    }));
  };

  // Delete an uploaded image from Cloudinary
  const deleteCloudinaryImage = async (public_id) => {
    const res = await fetch('/api/listing/delete-image', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ public_id }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Image deletion failed');
    }
  };

  // Upload images directly to Cloudinary
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';

    if (!files.length) return;

    if (formData.imageUrls.length + files.length > MAX_IMAGES) {
      return setError('You can upload a maximum of 6 images.');
    }

    if (files.some((file) =>
      !ALLOWED_TYPES.includes(file.type) || file.size > MAX_SIZE
    )) {
      return setError('Only JPG, PNG and WEBP images up to 5MB are allowed.');
    }

    const uploadedAssets = [];

    try {
      setUploading(true);
      setError('');

      for (const file of files) {
        // Get signed upload details from backend
        const sigRes = await fetch('/api/listing/upload-signature', {
          method: 'POST',
          credentials: 'include',
        });

        const sig = await sigRes.json();

        if (!sigRes.ok) {
          throw new Error(sig.message || 'Could not prepare image upload');
        }

        // Upload directly to Cloudinary
        const body = new window.FormData();
        body.append('file', file);
        body.append('timestamp', sig.timestamp);
        body.append('folder', sig.folder);
        body.append('api_key', sig.apiKey);
        body.append('signature', sig.signature);

        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
          { method: 'POST', body }
        );

        const image = await uploadRes.json();

        if (!uploadRes.ok) {
          throw new Error(image.error?.message || 'Image upload failed');
        }

        uploadedAssets.push({
          url: image.secure_url,
          public_id: image.public_id,
        });
      }

      // Update state after all uploads succeed
      setFormData((prev) => ({
        ...prev,
        imageUrls: [
          ...prev.imageUrls,
          ...uploadedAssets.map((image) => image.url),
        ],
        imageAssets: [...prev.imageAssets, ...uploadedAssets],
      }));
    } catch (err) {
      setError(err.message);

      // Clean up images uploaded before the failure
      for (const image of uploadedAssets) {
        try {
          await deleteCloudinaryImage(image.public_id);
        } catch (cleanupError) {
          console.error('Image cleanup failed:', cleanupError.message);
        }
      }
    } finally {
      setUploading(false);
    }
  };

  // Remove an image
  const handleRemoveImage = async (url) => {
    const asset = formData.imageAssets.find((image) => image.url === url);

    try {
      setRemoving(true);
      setError('');

      // Delete only newly uploaded images immediately
      // Saved images are deleted by the backend after listing update
      if (asset && !savedImages.current.has(asset.public_id)) {
        await deleteCloudinaryImage(asset.public_id);
      }

      setFormData((prev) => ({
        ...prev,
        imageUrls: prev.imageUrls.filter((image) => image !== url),
        imageAssets: prev.imageAssets.filter((image) => image.url !== url),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setRemoving(false);
    }
  };

  // Create or update listing
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentUser) {
      return setError('Please sign in before saving your listing.');
    }

    if (!formData.imageUrls.length) {
      return setError('Please upload at least one image.');
    }

    if (Number(formData.discountPrice) > Number(formData.regularPrice)) {
      return setError('Discount price cannot exceed regular price.');
    }

    try {
      setLoading(true);
      setError('');

      const res = await fetch(
        listingId
          ? `/api/listing/update/${listingId}`
          : '/api/listing/create',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            ...formData,
            regularPrice: Number(formData.regularPrice),
            discountPrice: Number(formData.discountPrice),
            bedrooms: Number(formData.bedrooms),
            bathrooms: Number(formData.bathrooms),
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Unable to save your listing.');
      }

      navigate(`/listing/${data._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && listingId && !formData.name) {
    return <div className="text-center p-10">Loading listing...</div>;
  }

  return (
    <main className="max-w-4xl mx-auto p-4">
      <Link to="/" className="flex items-center gap-2 mb-6">
        <ArrowLeft size={18} />
        Back
      </Link>

      <h1 className="text-3xl font-bold mb-6">
        {listingId ? 'Update Listing' : 'Create Listing'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Property Details */}
        <div className="grid md:grid-cols-2 gap-4">
          {fields.map(([label, id, type]) => (
            <label key={id} className="block">
              <span className="block mb-2 font-medium">{label}</span>
              <input
                id={id}
                type={type}
                min={type === 'number' ? 0 : undefined}
                value={formData[id]}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3"
              />
            </label>
          ))}
        </div>

        {/* Description */}
        <label className="block">
          <span className="block mb-2 font-medium">Description</span>
          <textarea
            id="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows="5"
            className="w-full border rounded-lg p-3"
          />
        </label>

        {/* Property Options */}
        <div className="flex flex-wrap gap-5">
          {['rent', 'sale'].map((type) => (
            <label key={type} className="flex gap-2 items-center">
              <input
                type="radio"
                name="type"
                checked={formData.type === type}
                onChange={() =>
                  setFormData((prev) => ({ ...prev, type }))
                }
              />
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </label>
          ))}

          {['furnished', 'parking', 'offer'].map((id) => (
            <label key={id} className="flex gap-2 items-center">
              <input
                type="checkbox"
                id={id}
                checked={formData[id]}
                onChange={handleChange}
              />
              {id.charAt(0).toUpperCase() + id.slice(1)}
            </label>
          ))}
        </div>

        {/* Property Images */}
        <section>
          <div className="flex justify-between items-center mb-3">
            <div>
              <h2 className="font-semibold">Property Images</h2>
              <p className="text-sm text-gray-500">
                Up to 6 images, 5MB each.
              </p>
            </div>

            <label className="cursor-pointer bg-slate-800 text-white px-4 py-2 rounded-lg flex gap-2">
              <ImagePlus size={18} />
              Add Photos
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                onChange={handleImageUpload}
                disabled={
                  uploading ||
                  removing ||
                  formData.imageUrls.length >= MAX_IMAGES
                }
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {formData.imageUrls.map((url, i) => (
              <div key={url} className="relative">
                <img
                  src={url}
                  alt={`Property ${i + 1}`}
                  className="w-full h-40 object-cover rounded-lg"
                />

                <button
                  type="button"
                  onClick={() => handleRemoveImage(url)}
                  disabled={uploading || removing}
                  className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full disabled:opacity-50"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>

          {uploading && (
            <p className="flex items-center gap-2 text-blue-600 mt-2">
              <Loader2 size={16} className="animate-spin" />
              Uploading images...
            </p>
          )}
        </section>

        {/* Error Message */}
        {error && (
          <p className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg">
            {error}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || uploading || removing}
          className="w-full bg-slate-800 text-white p-3 rounded-lg disabled:opacity-60"
        >
          {loading
            ? 'Saving...'
            : listingId
              ? 'Update Listing'
              : 'Create Listing'}
        </button>
      </form>
    </main>
  );
}
