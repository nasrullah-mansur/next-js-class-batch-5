const isLive = process.env.SSLCOMMERZ_IS_LIVE === "true";

export const SSL_BASE_URL = isLive
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";

export const SSL_STORE_ID = process.env.SSLCOMMERZ_STORE_ID!;
export const SSL_STORE_PASSWORD =
    process.env.SSLCOMMERZ_STORE_PASSWORD!;

/** Base URL of this app, without a trailing slash (e.g. http://localhost:3000). */
export function getAppUrl() {
    return (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

/** The fields SSLCommerz's validation API returns that we use. */
export type SSLValidationResponse = {
    status: "VALID" | "VALIDATED" | "INVALID_TRANSACTION" | string;
    tran_date: string;
    tran_id: string;
    val_id: string;
    amount: string;
    store_amount: string;
    currency: string;
    bank_tran_id: string;
    card_type: string;
    card_no: string;
    card_issuer: string;
    card_brand: string;
    card_issuer_country: string;
    currency_type: string;
    currency_amount: string;
    risk_level: string;
    risk_title: string;
};

export function isValidPayment(payment: SSLValidationResponse) {
    return ["VALID", "VALIDATED"].includes(payment.status);
}

export async function validateSSLPayment(valId: string): Promise<SSLValidationResponse> {
    if (!valId) {
        throw new Error("Validation ID is required");
    }

    const params = new URLSearchParams({
        val_id: valId,
        store_id: SSL_STORE_ID,
        store_passwd: SSL_STORE_PASSWORD,
        format: "json",
    });

    const response = await fetch(
        `${SSL_BASE_URL}/validator/api/validationserverAPI.php?${params.toString()}`,
        {
            method: "GET",
            cache: "no-store",
        }
    );

    if (!response.ok) {
        throw new Error(
            `SSLCommerz validation failed: ${response.status}`
        );
    }

    const result = await response.json();

    if (!result.status) {
        throw new Error("Invalid SSLCommerz validation response");
    }

    return result;
}
