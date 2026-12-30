import mongoose from 'mongoose';

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri || uri.includes('<username>')) {
    throw new Error('MONGODB_URI is not configured with a valid MongoDB Atlas/local connection string.');
  }

  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri, {
    autoIndex: process.env.NODE_ENV !== 'production',
  });
  return conn;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
