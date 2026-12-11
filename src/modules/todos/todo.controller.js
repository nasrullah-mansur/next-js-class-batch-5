import { todosService } from "./todo.service.js";


const getTodos = async (req, res) => {

    const data = await todosService.getTodos();


    if (data.status) {
        res.json({
            status: true,
            message: "Todos retrieved successfully",
            todos: data.todos
        })
    }


    res.json({
        status: false,
        message: data.message || "Something error",
    })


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

