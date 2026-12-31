import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }

  if (configureCloudinary()) {
    console.log('Cloudinary configured');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Jagan Store backend running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
}

startServer();
