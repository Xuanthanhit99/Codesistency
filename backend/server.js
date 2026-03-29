import express from "express";
import dotenv from "dotenv";
import authRouter from "./routes/auth.route.js";
import productRouter from "./routes/product.route.js";

import { connectDb } from "./config/db.js";
import cookieParser from "cookie-parser";
dotenv.config();

const server = express();
server.use(express.urlencoded());
server.use("/api/auth", authRouter);
server.use("/api/auth", productRouter);

server.use(express.json());
server.use(cookieParser());
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`connect server http://localhost:${3000}`);
  connectDb();
});
