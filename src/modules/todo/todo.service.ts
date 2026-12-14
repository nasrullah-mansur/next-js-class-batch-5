import { prisma } from "@/lib/prisma.js";


const createTodo = async () => {

    const user = await prisma.todo.create({
        data: {
            title: "this is title",
            content: "this is content",
            status: "Pending"
        },
    });

}


export const todoService = {
    createTodo
}