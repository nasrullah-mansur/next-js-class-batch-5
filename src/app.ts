
import cors from "cors";
import express from "express";

import ENV from "@/config/env.js";
import { errorMiddleware } from "@/middleware/error.middleware.js";
import { notFoundMiddleware } from "@/middleware/not-found.middleware.js";
import router from "@/route/index.js";
import cookieParser from "cookie-parser";


// CORS Configuration
const corsOptions: cors.CorsOptions = {
    origin: ENV.CORS.split(",").map((origin) => origin.trim()),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    optionsSuccessStatus: 204,
};

const app = express();

// Global Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API Routes
app.use('/api/v1', router);

// 404 Handler
app.use(notFoundMiddleware);

// Global Error Handler (Must be last)
app.use(errorMiddleware);

export default app;
