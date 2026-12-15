import { prisma } from "@/lib/prisma.js";
import type { CreateTodo } from "@/modules/todo/todo.type.js";


const getTodos = async () => {
    const todos = await prisma.todo.findMany();

    return todos;
}

const createTodo = async (body: CreateTodo) => {

    const user = await prisma.todo.create({
        data: {
            title: body.title,
            content: body.content,
            status: body.status
        },
    });

    return user;

}

const viewTodo = async () => { }

const updateTodo = async (id: number, data: CreateTodo) => {
    const deleteItem = await prisma.todo.update({
        where: {
            id: id,
        },
        data,
    });

    return deleteItem;
}

const deleteTodo = async (id: number) => {

    const deleteItem = await prisma.todo.delete({
        where: {
            id: id,
        },
    });

    return deleteItem;

}


export const todoService = {
    createTodo,
    getTodos,
    viewTodo,
    updateTodo,
    deleteTodo
}