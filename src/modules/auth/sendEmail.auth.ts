
import ENV from "@/config/env.js";
import { renderEmailTemplate } from "@/utils/render-email-template.js";
import { sendEmail } from "@/utils/send-email.js";

interface VerificationEmailData {
    name: string;
    email: string;
    token: string;
}

export const sendResetPasswordEmail = async (
    data: VerificationEmailData
) => {
    const html = await renderEmailTemplate(
        "email-verification",
        {
            name: data.name,
            token: data.token,
            front_end_url: ENV.FRONT_END_URL
        }
    );

    return sendEmail({
        to: data.email,
        subject: "Verify Your Email Address",
        html,
    });
};
