import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

export const connectDb = async () => {
    try {
        const connect = await mongoose.connect(process.env.MONGOSE_URL, {
            maxPoolSize: 5,
            socketTimeoutMS: 45000,
        })

        mongoose.connection.on("connected", () => {
            console.log(`✅ MongoDB connected: ${conn.connection.host}`);
        });

        mongoose.connection.on("disconnected", () => {
            console.log("❌ MongoDB disconnected");
        });

        mongoose.connection.on("error", (err) => {
            console.log("🔥 MongoDB error:", err.message);
        });


    } catch (error) {
    console.log("error connect db", error.message);
    process.exit(1);
    }
}