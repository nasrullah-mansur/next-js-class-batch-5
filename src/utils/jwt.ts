import ENV from "@/config/env.js";
import type { LoggedInUser } from "@/modules/auth/type.auth.js";
import jwt, { type JwtPayload } from "jsonwebtoken";

export const jwtSign = (payload: LoggedInUser): string => {
    return jwt.sign(payload, ENV.PRIVATE_KEY, {
        // algorithm: "RS256",
        expiresIn: "7d",
    });
};

export const jwtDecode = (token: string): JwtPayload | string => {
    return jwt.verify(token, ENV.PRIVATE_KEY, {
        // algorithms: ["RS256"],
    });
};