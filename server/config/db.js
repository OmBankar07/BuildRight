import mongoose from 'mongoose';

export default async function connectDB() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://bankarom197_db_user:0dEqrPpok2FdDi8G@ac-gmbg6wi-shard-00-00.xtnxni3.mongodb.net:27017,ac-gmbg6wi-shard-00-01.xtnxni3.mongodb.net:27017,ac-gmbg6wi-shard-00-02.xtnxni3.mongodb.net:27017/?ssl=true&replicaSet=atlas-u3c5e5-shard-0&authSource=admin&appName=Cluster0';
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
}
