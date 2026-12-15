import type {
    NextFunction,
    Request,
    RequestHandler,
    Response,
} from "express";

type AsyncController = (
    req: Request,
    res: Response,
    next: NextFunction
) => Promise<unknown>;

const catchAsync = (fn: AsyncController): RequestHandler => {
    return async (req, res, next) => {
        try {
            await fn(req, res, next);
        } catch (error) {
            next(error);
        }
    };
};

export default catchAsync;