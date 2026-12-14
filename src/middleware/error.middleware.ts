
import ENV from "@/config/env.js";
import type { NextFunction, Request, Response } from "express";

export const errorMiddleware = (
    err: Error & { statusCode?: number },
    _req: Request,
    res: Response,
    _next: NextFunction
) => {
    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error",
        ...(ENV.NODE_ENV === "development" && {
            stack: err.stack,
        }),
    });
};
