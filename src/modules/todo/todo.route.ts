import { todoController } from "@/modules/todo/todo.controller.js";
import { Router } from "express";


const router = Router();


router.post('/', todoController.createTodo);


export default router;
