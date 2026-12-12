import dotenv from "dotenv";
dotenv.config();

export const env = {
    port: process.env.PORT || 5000,
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    nodeEnv: process.env.NODE_ENV,
};

