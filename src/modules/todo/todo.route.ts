import validateRequest from "@/middleware/validate.middleware.js";
import { todoController } from "@/modules/todo/todo.controller.js";
import { createTodoSchema, todoIdSchema, updateTodoSchema } from "@/modules/todo/todo.validation.js";
import { Router } from "express";


const router = Router();


router.get('/', todoController.getTodos);
router.post('/', validateRequest(createTodoSchema), todoController.createTodo);
router.patch(
    '/:id',
    validateRequest(todoIdSchema, "params"),
    validateRequest(updateTodoSchema),
    todoController.updateTodo
);

router.delete('/:id', validateRequest(todoIdSchema, "params"), todoController.deleteTodo);


export default router;
