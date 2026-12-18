import { prisma } from "@/lib/prisma.js";
import type { LoginType, UserType } from "@/modules/auth/type.auth.js";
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
        image: user.image,
    }


    const token = jwtSign(responseUser);




    return {
        user: responseUser,
        token,
    };

}




export const authService = {
    signup,
    login
}



