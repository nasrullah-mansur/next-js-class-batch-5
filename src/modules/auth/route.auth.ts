import authenticate from "@/middleware/auth.middleware.js";
import validateRequest from "@/middleware/validate.middleware.js";
import { authController } from "@/modules/auth/controller.auth.js";
import { createUserSchema, loginSchema } from "@/modules/auth/validation.auth.js";
import { Router } from "express";



const authRouter = Router();


authRouter.post("/signup", validateRequest(createUserSchema), authController.signup);

authRouter.post('/login', validateRequest(loginSchema), authController.login);

authRouter.get('/profile', authenticate, authController.profile);

export default authRouter;


