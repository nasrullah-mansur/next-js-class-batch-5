
import ENV from "@/config/env.js";
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

// @ts-ignore - Prisma generated client is outside the configured rootDir
import { Prisma } from "../../generated/prisma/client.js";

interface AppError extends Error {
    statusCode?: number;
    errors?: {
        field: string;
        message: string;
    }[];
}

export const errorMiddleware = (
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
) => {
    let statusCode = 500;
    let message = "Internal Server Error";
    let errors: AppError["errors"];

    // Normalize error without losing its original properties
    const error = err as AppError;

    // Zod validation errors
    if (error instanceof ZodError) {
        statusCode = 400;
        message = "Validation failed. Please check your input.";

        errors = error.issues.map((issue) => ({
            field: issue.path.join(".") || "input",
            message: issue.message,
        }));
    }

    // Custom application errors
    else if (typeof error.statusCode === "number") {
        statusCode = error.statusCode;
        message = error.message;
        errors = error.errors;
    }

    // Prisma known request errors
    else if (error instanceof Prisma.PrismaClientKnownRequestError) {
        switch (error.code) {
            case "P2002":
                statusCode = 409;
                message = "A record with this value already exists.";
                break;

            case "P2003":
                statusCode = 400;
                message = "Invalid reference. Related record does not exist.";
                break;

            case "P2025":
                statusCode = 404;
                message = "Requested record not found.";
                break;

            case "P2014":
                statusCode = 409;
                message = "This operation violates a required relation.";
                break;

            case "P2021":
            case "P2022":
                statusCode = 500;
                message = "Database schema error.";
                break;

            default:
                statusCode = 400;
                message = "Database request failed.";
        }
    }

    // Prisma validation errors
    else if (error instanceof Prisma.PrismaClientValidationError) {
        statusCode = 400;
        message = "Invalid database query.";
    }

    // Prisma initialization errors
    else if (error instanceof Prisma.PrismaClientInitializationError) {
        statusCode = 503;
        message = "Database connection failed.";
    }

    // Prisma engine errors
    else if (error instanceof Prisma.PrismaClientRustPanicError) {
        statusCode = 500;
        message = "Database engine encountered an unexpected error.";
    }

    // Invalid JSON errors
    else if (error instanceof SyntaxError && "body" in error) {
        statusCode = 400;
        message = "Invalid JSON format.";
    }

    // Unknown errors
    else {
        console.error("Unhandled Error:", err);
    }

    return res.status(statusCode).json({
        success: false,
        message,
        ...(errors?.length && { errors }),
        ...(ENV.NODE_ENV === "development" && {
            error: error.message,
            stack: error.stack,
        }),
    });
};
