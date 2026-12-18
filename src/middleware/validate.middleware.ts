import type { RequestHandler } from "express";
import type { ZodType } from "zod";

type ValidationSource = "body" | "params" | "query" | "headers";

const validateRequest = (
    schema: ZodType,
    source: ValidationSource = "body"
): RequestHandler => {
    return (req, _res, next) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.join(".") || source,
                message: issue.message,
            }));

            return next({
                statusCode: 400,
                message: "Validation failed. Please check your input.",
                errors,
            });
        }

        req[source] = result.data;

        next();
    };
};

export default validateRequest;