import { Router } from "express";

import TodosRouter from "../modules/todos/todo.routes.js";


const router = Router();


router.use('/todos', TodosRouter)


export default router;


