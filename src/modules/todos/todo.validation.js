import { z } from "zod";

export const createTodoSchema = z.object({
    title: z
        .string("Please type something")
        .trim()
        .min(3, "Title must be at least 3 characters")
        .max(100, "Title cannot exceed 100 characters"),

    content: z
        .string()
        .trim()
        .min(3, "Content must be at least 3 characters")
        .max(1000, "Content cannot exceed 1000 characters"),

    status: z.enum(
        ["Started", "Running", "Closed", "Completed"],
        {
            error: "Please select a valid status",
        }
    ).default("Started"),
});