import { z } from "zod";

export enum Role {
    Admin = "Admin",
    Worker = "Worker",
}

export enum Status {
    Active = "Active",
    Inactive = "Inactive",
}

export const createUserSchema = z.object({
    name: z
        .string()
        .min(3, "Name must be at least 3 characters")
        .max(100, "Name cannot exceed 100 characters")
        .trim(),

    email: z
        .string()
        .email("Please provide a valid email address")
        .toLowerCase()
        .trim(),

    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(32, "Password cannot exceed 32 characters"),

    image: z
        .string()
        .url("Please provide a valid image URL")
        .optional(),

    role: z
        .enum(Role)
        .default(Role.Worker),

    status: z
        .enum(Status)
        .default(Status.Active),
});

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "Email is required")
        .email("Please provide a valid email address")
        .toLowerCase(),

    password: z
        .string()
        .min(1, "Password is required"),
});


export const bearerTokenSchema = z.object({
    authorization: z
        .string()
        .min(1, "Authorization header is required")
        .regex(/^Bearer\s+\S+$/i, "Invalid Bearer token format")
        .transform((value) => value.replace(/^Bearer\s+/i, "").trim()),
});


export const resetPasswordSchema = z.object({

    email: z
        .string()
        .email("Please provide a valid email address")
        .toLowerCase()
        .trim(),


});


export const updatePasswordSchema = z
    .object({
        token: z
            .string()
            .length(32, "Invalid or expired token")
            .regex(/^[a-zA-Z0-9]+$/, "Invalid token format"),

        password: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .max(32, "Password cannot exceed 32 characters"),

        confirm_password: z
            .string()
            .min(1, "Please confirm your password"),
    })
    .superRefine(({ password, confirm_password }, ctx) => {
        if (password !== confirm_password) {
            ctx.addIssue({
                code: "custom",
                path: ["confirm_password"],
                message: "Passwords do not match",
            });
        }
    });

export type UpdatePasswordType = z.infer<
    typeof updatePasswordSchema
>;


export type BearerTokenInput = z.infer<typeof bearerTokenSchema>;

export type LoginInput = z.infer<typeof loginSchema>;

export type CreateUserInput = z.infer<typeof createUserSchema>;