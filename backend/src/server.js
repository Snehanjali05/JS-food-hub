import dotenv from "dotenv";
dotenv.config({ quiet: true });
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import indexRoutes from "./routes/index.js";
import User from './models/User.js';
import authRoutes from './routes/auth.js';

// Load environment variables
dotenv.config();

// connect to MongoDB
connectDB();
const app = express();

// CORS configuration 
const corsOptions = {
    origin: 'http://localhost:5173', // Frontend URL
    credentials: true, // Allow cookies (HTTP-only)
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());


// Routes
//app.use("/api", routes);
app.use('/api/auth', authRoutes);
app.use('/', indexRoutes);


// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`server running on port ${PORT}`);
});








