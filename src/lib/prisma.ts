
import ENV from "@/config/env.js";
import { PrismaPg } from "@prisma/adapter-pg";
// @ts-ignore - Prisma generated client is outside rootDir

import { PrismaClient } from "../../generated/prisma/client";


const adapter = new PrismaPg({
    connectionString: ENV.DIRECT_URL,
});

export const prisma = new PrismaClient({
    adapter,
});
