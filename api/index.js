import 'dotenv/config';
import app from '../server/app.js';
import { connectToDatabase } from '../server/db.js';

export default async function handler(req, res) {
  try {
    await connectToDatabase();
    return app(req, res);
  } catch (error) {
    console.error('API startup error:', error.message);
    return res.status(503).json({
      success: false,
      message: 'Database is unavailable. Check the MONGO environment variable and MongoDB Atlas Network Access settings.',
    });
  }
}
