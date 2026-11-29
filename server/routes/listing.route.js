import express from 'express';
import {
  createListing,
  deleteListing,
  updateListing,
  getListing,
  getListings,
  getListingUploadSignature,
  deleteListingImage,
} from '../controllers/listing.controller.js';
import { verifyToken } from '../utils/verifyUser.js';

const router = express.Router();

// Cloudinary image operations
router.post('/upload-signature', verifyToken, getListingUploadSignature);
router.delete('/delete-image', verifyToken, deleteListingImage);

// Listing operations
router.post('/create', verifyToken, createListing);
router.delete('/delete/:id', verifyToken, deleteListing);
router.post('/update/:id', verifyToken, updateListing);
router.get('/get/:id', getListing);
router.get('/get', getListings);

export default router;
