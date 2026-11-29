
import 'dotenv/config';
import app from '../server/app.js';
import { connectToDatabase } from '../server/db.js';

export default async function handler(req, res) {
  try {
    await connectToDatabase();
    return app(req, res);
  } catch (error) {
    console.error('API startup error:', error);

    return res.status(503).json({
      success: false,
      message: 'Database connection failed. Check Vercel Runtime Logs.',
      error: error.message,
      errorName: error.name,
    });
  }
}
