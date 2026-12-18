
import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    PORT: z.coerce
        .number()
        .int()
        .min(1)
        .max(65535)
        .default(5000),

    CORS: z
        .string()
        .min(1, "CORS is required"),

    NODE_ENV: z
        .string()
        .min(1, "NODE_ENV is required"),

    DIRECT_URL: z
        .string()
        .min(1, "DIRECT_URL is required"),

    PRIVATE_KEY: z
        .string()
        .min(1, "PRIVATE_KEY is required"),
});

const envValidation = envSchema.safeParse(process.env);

if (!envValidation.success) {
    console.error("❌ Invalid environment variables:");

    console.error(
        z.prettifyError(envValidation.error)
    );

    process.exit(1);
}

const ENV = envValidation.data;

export default ENV;
