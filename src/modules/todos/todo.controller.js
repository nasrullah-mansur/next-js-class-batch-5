import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { todosService } from "./todo.service.js";


const getTodos = async (req, res, next) => {

    try {
        const data = await todosService.getTodos();

        res.status(HTTP_STATUS.OK).json({
            status: true,
            message: "Todos retrieved successfully",
            todos: data
        })

    } catch (error) {
        next(error);
    }



}


const createTodo = async (req, res) => {

    const formData = req.body;

    const data = await todosService.createTodo(formData);

    if (data.status) {
        res.json({
            status: true,
            message: "Todos retrieved successfully",
            todo: data.todo
        })
    }


    res.json({
        status: false,
        message: data.message || "Something error",
    })

}


const deleteTodo = (req, res) => {

}


export {
    createTodo,
    deleteTodo, getTodos
};

