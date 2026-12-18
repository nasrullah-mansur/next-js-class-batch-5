import { jwtDecode } from "@/utils/jwt.js";
import type { RequestHandler } from "express";

declare global {
    namespace Express {
        interface User {
            [key: string]: unknown;
        }

        interface Request {
            user?: Express.User;
        }
    }
}

const authenticate: RequestHandler = (req, res, next) => {
    try {
        const token = req.cookies?.accessToken;




        if (!token) {
            res.status(401).json({
                status: false,
                message: "Authentication required",
            });
        }

        const decoded = jwtDecode(token);




        if (!decoded) {
            res.status(401).json({
                status: false,
                message: "Authentication required",
            });
        }

        // Attach decoded user information to request
        req.user = decoded as Express.User;

        next();
    } catch {
        return next({
            statusCode: 401,
            message: "Invalid or expired token",
        });
    }
};

export default authenticate;
