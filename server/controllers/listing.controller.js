
import Listing from '../models/listing.model.js';
import { errorHandler } from '../utils/error.js';
import cloudinary from '../config/cloudinary.js';

// Check that uploaded images belong to the logged-in user
const validateImages = (images, userId) => {
  const folder = `listing-photos/${userId}/`;

  return Array.isArray(images) && images.every(
    (image) =>
      image.url &&
      image.public_id &&
      image.public_id.startsWith(folder)
  );
};

// Delete images from Cloudinary
const removeCloudinaryImages = async (images) => {
  await Promise.allSettled(
    images.map(async ({ public_id }) => {
      const result = await cloudinary.uploader.destroy(public_id, {
        resource_type: 'image',
      });

      if (result.result !== 'ok' && result.result !== 'not found') {
        throw new Error(`Could not delete Cloudinary image: ${public_id}`);
      }
    })
  ).then((results) => {
    results
      .filter((result) => result.status === 'rejected')
      .forEach((result) => console.error(result.reason));
  });
};

// Generate secure Cloudinary upload signature
export const getListingUploadSignature = async (req, res, next) => {
  try {
    const timestamp = Math.round(Date.now() / 1000);
    const folder = `listing-photos/${req.user.id}`;

    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      process.env.CLOUDINARY_API_SECRET
    );

    res.status(200).json({
      timestamp,
      folder,
      signature,
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    });
  } catch (error) {
    next(error);
  }
};

// Delete an uploaded image that is not attached to a listing
export const deleteListingImage = async (req, res, next) => {
  try {
    const { public_id } = req.body;
    const folder = `listing-photos/${req.user.id}/`;

    if (!public_id || !public_id.startsWith(folder)) {
      return next(errorHandler(403, 'Invalid image or permission denied.'));
    }

    const usedImage = await Listing.exists({
      userRef: req.user.id,
      'imageAssets.public_id': public_id,
    });

    if (usedImage) {
      return next(errorHandler(400, 'Remove this image from your listing first.'));
    }

    const result = await cloudinary.uploader.destroy(public_id, {
      resource_type: 'image',
    });

    if (result.result !== 'ok' && result.result !== 'not found') {
      return next(errorHandler(500, 'Cloudinary image deletion failed.'));
    }

    res.status(200).json({
      success: true,
      message: 'Image deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// Create listing
export const createListing = async (req, res, next) => {
  try {
    const { imageAssets = [], ...details } = req.body;

    if (imageAssets.length && !validateImages(imageAssets, req.user.id)) {
      return next(errorHandler(403, 'Invalid property images.'));
    }

    const listing = await Listing.create({
      ...details,
      imageAssets,
      imageUrls: imageAssets.length
        ? imageAssets.map((image) => image.url)
        : details.imageUrls,
      userRef: req.user.id,
    });

    res.status(201).json(listing);
  } catch (error) {
    next(error);
  }
};

// Delete listing and its Cloudinary images
export const deleteListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return next(errorHandler(404, 'Listing not found!'));
    }

    if (req.user.id !== listing.userRef) {
      return next(errorHandler(401, 'You can only delete your own listings!'));
    }

    await Listing.findByIdAndDelete(req.params.id);

    // Clean up Cloudinary images after deleting the database record
    await removeCloudinaryImages(listing.imageAssets || []);

    res.status(200).json('Listing has been deleted!');
  } catch (error) {
    next(error);
  }
};

// Update listing and remove images no longer used
export const updateListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return next(errorHandler(404, 'Listing not found!'));
    }

    if (req.user.id !== listing.userRef) {
      return next(errorHandler(401, 'You can only update your own listings!'));
    }

    const { userRef, imageAssets, ...updates } = req.body;

    let removedImages = [];

    if (imageAssets !== undefined) {
      if (!validateImages(imageAssets, req.user.id)) {
        return next(errorHandler(403, 'Invalid property images.'));
      }

      const newIds = new Set(imageAssets.map((image) => image.public_id));

      removedImages = (listing.imageAssets || []).filter(
        (image) => !newIds.has(image.public_id)
      );

      updates.imageAssets = imageAssets;
      updates.imageUrls = imageAssets.map((image) => image.url);
    }

    const updatedListing = await Listing.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    // Delete removed images only after MongoDB successfully updates
    await removeCloudinaryImages(removedImages);

    res.status(200).json(updatedListing);
  } catch (error) {
    next(error);
  }
};

// Get one listing
export const getListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return next(errorHandler(404, 'Listing not found!'));
    }

    res.status(200).json(listing);
  } catch (error) {
    next(error);
  }
};

// Get listings with search, filters and sorting
export const getListings = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 9;
    const startIndex = parseInt(req.query.startIndex) || 0;

    const offer = req.query.offer === undefined || req.query.offer === 'false'
      ? { $in: [false, true] }
      : req.query.offer;

    const furnished = req.query.furnished === undefined || req.query.furnished === 'false'
      ? { $in: [false, true] }
      : req.query.furnished;

    const parking = req.query.parking === undefined || req.query.parking === 'false'
      ? { $in: [false, true] }
      : req.query.parking;

    const type = req.query.type === undefined || req.query.type === 'all'
      ? { $in: ['sale', 'rent'] }
      : req.query.type;

    const rawSearchTerm = String(req.query.searchTerm || '').slice(0, 100);
    const searchTerm = rawSearchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const allowedSortFields = new Set(['createdAt', 'regularPrice', 'name']);
    const requestedSort = String(req.query.sort || 'createdAt');
    const sort = allowedSortFields.has(requestedSort) ? requestedSort : 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;

    const listings = await Listing.find({
      name: { $regex: searchTerm, $options: 'i' },
      offer,
      furnished,
      parking,
      type,
    })
      .sort({ [sort]: order })
      .limit(limit)
      .skip(startIndex);

    res.status(200).json(listings);
  } catch (error) {
    next(error);
  }
};
