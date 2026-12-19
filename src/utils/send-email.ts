
import ENV from "@/config/env.js";
import nodemailer from "nodemailer";

interface SendEmailOptions {
    to: string | string[];
    subject: string;
    text?: string;
    html?: string;
    cc?: string | string[];
    bcc?: string | string[];
}

const transporter = nodemailer.createTransport({
    host: ENV.SMTP_HOST,
    port: ENV.SMTP_PORT,

    // Port 465 uses SSL; port 587 uses STARTTLS.
    secure: false,

    // Upgrade the connection to TLS on port 587.
    requireTLS: true,

    auth: {
        user: ENV.SMTP_USER,
        pass: ENV.SMTP_PASS,
    },
});

export const sendEmail = async ({
    to,
    subject,
    text,
    html,
    cc,
    bcc,
}: SendEmailOptions) => {
    try {
        const info = await transporter.sendMail({
            from: ENV.SMTP_FROM,
            to,
            subject,
            text,
            html,
            cc,
            bcc,
        });

        return {
            success: true,
            messageId: info.messageId,
        };

    } catch (error) {
        console.error("Email sending error:", error);

        throw new Error(
            error instanceof Error
                ? error.message
                : "Failed to send email"
        );
    }
};
