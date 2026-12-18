import bcrypt from "bcryptjs";

const hashPass = async (password: string | number) => {
    const hash = await bcrypt.hash(String(password), 12);

    return hash;
}

const comparePass = async (password: string | number, hash: string) => {
    return await bcrypt.compare(String(password), hash);
}


export {
    comparePass, hashPass
};

