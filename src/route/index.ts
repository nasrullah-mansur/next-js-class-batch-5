import { Router } from "express";

import TodoRouter from "@/modules/todo/todo.route.js";

const router = Router();


router.use('/todos', TodoRouter);



export default router;

