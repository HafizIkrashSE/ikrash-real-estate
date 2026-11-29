import mongoose from 'mongoose';

let cached = globalThis.__ikrashMongo;

if (!cached) {
  cached = globalThis.__ikrashMongo = { connection: null, promise: null };
}

export async function connectToDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  if (!process.env.MONGO) {
    throw new Error('MONGO is missing. Add your MongoDB Atlas connection string to the environment.');
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGO, {
      serverSelectionTimeoutMS: 10000,
    }).then((mongooseInstance) => mongooseInstance).catch((error) => {
      cached.promise = null;
      throw error;
    });
  }

  cached.connection = await cached.promise;
  return cached.connection;
}
