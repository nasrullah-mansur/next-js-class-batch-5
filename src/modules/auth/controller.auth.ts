import { authService } from "@/modules/auth/service.auth.js";
import type { UserType } from "@/modules/auth/type.auth.js";
import catchAsync from "@/utils/cachAsync.js";
import { setCookie } from "@/utils/cookies.js";
import successResponse from "@/utils/susccessResponse.js";


const signup = catchAsync(async (req, res) => {

    const user = await authService.signup(req.body);

    const responseUser = {
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
    }

    successResponse(res, {
        statusCode: 201,
        data: responseUser,
        message: "Signup successfully"
    });

})

const login = catchAsync(async (req, res) => {

    const user = await authService.login(req.body);

    if ("status" in user && !user.status) {
        res.status(401).json({
            status: false,
            message: user.message
        })
    }


    setCookie(res, user.token as string);

    const { user: responseData } = user;

    successResponse(res, {
        statusCode: 201,
        data: responseData,
        message: "Signup successfully"
    });

})


const profile = catchAsync(async (req, res) => {


    const user = (req.user) as UserType;

    const responseData = {
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role
    }



    successResponse(res, {
        statusCode: 201,
        data: responseData,
        message: "Signup successfully"
    });
})




export const authController = {
    signup,
    login,
    profile
}