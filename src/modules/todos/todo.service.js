import { supabase } from "../../config/supabase.js";
import ApiError from "../../utils/ApiError.js";

const getTodos = async () => {

    try {
        const { data, error } = await supabase.from("todos")
            .select("test")

        if (error) {
            throw new ApiError(401, "Database Error");
        }

        return data;


    } catch (error) {

        throw new ApiError(401, error.message || "Something error");
    }




}



const createTodo = async (formData) => {
    const { data, error } = await supabase.from("todos")
        .insert({
            title: formData.title,
            content: formData.content,
            status: formData.status
        })
        .select()
        .maybeSingle();

    if (error) {
        return {
            status: false,
            message: error.message || "Something error"
        }
    }

    return {
        status: true,
        todo: data,
    }
}




export const todosService = {
    getTodos,
    createTodo
};

