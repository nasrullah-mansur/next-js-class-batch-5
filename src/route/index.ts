import { Router } from "express";

import authRouter from "@/modules/auth/route.auth.js";
import TodoRouter from "@/modules/todo/todo.route.js";

const router = Router();


router.use('/todos', TodoRouter);

router.use('/auth', authRouter);



export default router;

