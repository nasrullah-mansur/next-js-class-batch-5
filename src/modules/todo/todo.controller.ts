import { todoService } from "@/modules/todo/todo.service.js";
import catchAsync from "@/utils/cachAsync.js";
import successResponse from "@/utils/susccessResponse.js";


const getTodos = catchAsync(async (req, res) => {
    const todo = await todoService.getTodos();

    successResponse(res, {
        statusCode: 200,
        data: todo,
        message: "Data retrieved successfully"
    });

});


const createTodo = catchAsync(async (req, res) => {
    const todo = await todoService.createTodo(req.body);

    successResponse(res, {
        statusCode: 201,
        data: todo,
        message: "Data created successfully"
    });
})


const viewTodo = catchAsync(async (req, res) => {

})

const deleteTodo = catchAsync(async (req, res) => {

    const { id } = req.params;

    const todo = await todoService.deleteTodo(Number(id))

    successResponse(res, {
        statusCode: 200,
        data: todo,
        message: "Data deleted successfully"
    });
})

const updateTodo = catchAsync(async (req, res) => {
    const { id } = req.params;

    const todo = await todoService.updateTodo(Number(id), req.body)

    successResponse(res, {
        statusCode: 201,
        data: todo,
        message: "Data updated successfully"
    });
})


export const todoController = {
    createTodo,
    getTodos,
    viewTodo,
    deleteTodo,
    updateTodo
}