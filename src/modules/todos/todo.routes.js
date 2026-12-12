import { Router } from "express";
import { validate } from "../../middleware/validate.middleware.js";
import { createTodo, deleteTodo, getTodos } from "./todo.controller.js";
import { createTodoSchema } from "./todo.validation.js";


const router = Router();


router.get("/", getTodos);
router.post('/', validate(createTodoSchema), createTodo)
router.delete('/:id', deleteTodo)


export default router;