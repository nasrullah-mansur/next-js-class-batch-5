import { supabase } from "../../config/supabase.js";

const getTodos = async () => {
    const { data, error } = await supabase.from("todos")
        .select("*")

    if (error) {
        return {
            status: false,
            message: error.message || "Something error"
        }
    }

    return {
        status: true,
        todos: data,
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

