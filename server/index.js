import 'dotenv/config';
import app from './app.js';
import { connectToDatabase } from './db.js';

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectToDatabase();
    console.log('Connected to MongoDB.');

    app.listen(PORT, () => {
      console.log(`Ikrash Real Estate API listening on port ${PORT}.`);
    });
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

startServer();
