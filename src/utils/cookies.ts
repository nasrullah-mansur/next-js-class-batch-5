import type { CookieOptions, Response } from "express";

const cookieOptions: CookieOptions = {
    httpOnly: true,
    // secure: ENV.NODE_ENV === "production",
    secure: false,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
};

export const setCookie = (res: Response, token: string): void => {
    res.cookie("accessToken", token, cookieOptions);
};

export const clearCookie = (res: Response): void => {
    res.clearCookie("accessToken", {
        ...cookieOptions,
        maxAge: undefined,
    });
};