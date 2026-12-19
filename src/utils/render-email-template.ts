
import { readFile } from "node:fs/promises";

export const renderEmailTemplate = async (
    templateName: string,
    data: Record<string, string | number>
): Promise<string> => {
    const templatePath = new URL(
        `../templates/${templateName}.html`,
        import.meta.url
    );

    let html = await readFile(templatePath, "utf-8");

    for (const [key, value] of Object.entries(data)) {
        const safeValue = String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

        html = html.replaceAll(`{{${key}}}`, safeValue);
    }

    return html;
};
