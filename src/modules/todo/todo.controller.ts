import { todoService } from "@/modules/todo/todo.service.js";
import type { Request, Response } from "express";

const createTodo = async (req: Request, res: Response) => {
    const todo = await todoService.createTodo();

    res.status(201).json({
        status: true,
        data: todo
    })
}


export const todoController = {
    createTodo
}