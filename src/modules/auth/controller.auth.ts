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
    const result = await authService.login(req.body);

    if (!result.status) {
        return res.status(401).json({
            status: false,
            message: result.message,
        });
    }

    setCookie(res, result.token as string);

    return successResponse(res, {
        statusCode: 200,
        data: result.user,
        message: "Login successfully",
    });
});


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




const resetPass = catchAsync(async (req, res) => {

    const email = req.body.email;


    const user = await authService.resetPass(email);


    if (!user.status) {
        res.status(401).json({
            status: false,
            message: user.message
        })

    }


    successResponse(res, {
        statusCode: 201,
        data: user,
        message: "Reset link sent to email"
    });
})

const changePass = catchAsync(async (req, res) => {

    const { password, token } = req.body;


    const user = await authService.changePass(password, token);


    if (!user.status) {
        res.status(401).json({
            status: false,
            message: user.message
        })

    }


    successResponse(res, {
        statusCode: 201,
        data: user,
        message: "Password updated successfully"
    });
})







export const authController = {
    signup,
    login,
    profile,
    resetPass,
    changePass
}