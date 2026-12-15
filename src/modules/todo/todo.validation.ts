
import { z } from "zod";

export const createTodoSchema = z.object({
    title: z
        .string()
        .min(3, "Title must be at least 3 characters")
        .max(100, "Title cannot exceed 100 characters"),

    content: z
        .string()
        .min(3, "Content must be at least 3 characters"),

    status: z
        .enum(["Started", "Running", "Closed", "Completed"])
        .default("Started"),
});


export const todoIdSchema = z.object({
    id: z.coerce
        .number({
            error: "Todo ID must be a valid number.",
        })
        .int("Todo ID must be an integer.")
        .positive("Todo ID must be greater than zero."),
});


export const updateTodoSchema = z.object({

    title: z
        .string()
        .trim()
        .min(3, "Title must be at least 3 characters.")
        .max(100, "Title cannot exceed 100 characters.")
        .optional(),

    content: z
        .string()
        .trim()
        .min(3, "Content must be at least 3 characters.")
        .optional(),

    status: z
        .enum(["Started", "Running", "Closed", "Completed"])
        .optional(),
}).refine(
    ({ title, content, status }) =>
        title !== undefined ||
        content !== undefined ||
        status !== undefined,
    {
        message: "At least one field must be provided for update.",
    }
);

