import mongoose from 'mongoose';

export async function connectDB(uri) {
  if (!uri) throw new Error('MONGODB_URI missing');
  mongoose.set('strictQuery', true);
  
  // Parse URI to determine if we need TLS
  const isAtlas = uri.includes('mongodb+srv://') || uri.includes('atlas');
  
  const options = {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000
  };
  
  // Only add TLS options for Atlas connections
  if (isAtlas) {
    options.tls = true;
    options.tlsAllowInvalidCertificates = true;
  }
  
  await mongoose.connect(uri, options);
  return mongoose.connection;
}
