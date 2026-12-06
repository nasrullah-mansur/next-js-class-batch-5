
const isLive = process.env.SSLCOMMERZ_IS_LIVE === "true";

export const SSL_BASE_URL = isLive
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";

export const SSL_STORE_ID = process.env.SSLCOMMERZ_STORE_ID!;
export const SSL_STORE_PASSWORD =
    process.env.SSLCOMMERZ_STORE_PASSWORD!;

export async function validateSSLPayment(valId: string) {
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
