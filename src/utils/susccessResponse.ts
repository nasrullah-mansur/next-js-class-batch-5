import type { Response } from "express";

type Obj = {
    statusCode?: number;
    data: unknown;
    message?: string;
}

const successResponse = (res: Response, obj: Obj) => {
    return res.status(obj.statusCode || 200).json({
        status: true,
        message: obj.message || "Data success",
        data: obj.data || null,
    })
}


export default successResponse;