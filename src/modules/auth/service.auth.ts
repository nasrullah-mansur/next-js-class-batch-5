import { prisma } from "@/lib/prisma.js";
import { sendResetPasswordEmail } from "@/modules/auth/sendEmail.auth.js";
import type { LoginType, UserType } from "@/modules/auth/type.auth.js";
import { generateToken } from "@/utils/generate-token.js";
import { jwtSign } from "@/utils/jwt.js";
import { comparePass, hashPass } from "@/utils/password.js";




const signup = async (data: UserType) => {

    const hasPassword = await hashPass(data.password);

    const user = await prisma.user.create({
        data: { ...data, password: hasPassword },
    });


    return user;


}


const login = async (data: LoginType) => {

    const { email, password } = data;

    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        return {
            status: false,
            message: "Email or password didn't match"
        }
    }

    const checkPassword = await comparePass(password, user.password);

    if (!checkPassword) {
        return {
            status: false,
            message: "Email or password didn't match"
        }
    }

    if (user.status === "Inactive") {
        return {
            status: false,
            message: "Inactive user"
        }
    }


    const responseUser = {
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image
    }


    const token = jwtSign(responseUser);




    return {
        status: true,
        user: responseUser,
        token,
    };

}

const resetPass = async (email: string) => {

    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        return {
            status: false,
            message: "Email or password didn't match"
        }
    }

    const token = generateToken();

    const updateUser = await prisma.user.update({
        where: { email },
        data: { resetPasswordToken: token },
    });

    await sendResetPasswordEmail({
        name: user.name,
        email: email,
        token: token,
    });

    return {
        status: true,
        message: "Email sent to your email address"
    }


}

const changePass = async (password: string, token: string) => {
    const user = await prisma.user.findUnique({
        where: { resetPasswordToken: token },
    });

    if (!user) {
        return {
            status: false,
            message: "Wrong token"
        }
    }

    const updatePassword = await hashPass(password);

    const updateUser = await prisma.user.update({
        where: { resetPasswordToken: token },
        data: {
            resetPasswordToken: null,
            password: updatePassword
        },
    });


    return {
        status: true,
        message: "Password updated successfully"
    }
}


export const authService = {
    signup,
    login,
    resetPass,
    changePass
}



