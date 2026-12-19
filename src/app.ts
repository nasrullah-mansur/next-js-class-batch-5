import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";

import ENV from "@/config/env.js";
import { errorMiddleware } from "@/middleware/error.middleware.js";
import { notFoundMiddleware } from "@/middleware/not-found.middleware.js";
import router from "@/route/index.js";

const app = express();

const corsOptions: cors.CorsOptions = {
    origin: ENV.CORS.split(",").map((origin) => origin.trim()),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use("/api/v1", router);

// Error handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;