import { getAppUrl, SSL_BASE_URL, SSL_STORE_ID, SSL_STORE_PASSWORD } from "@/src/lib/sslcommerz";

export async function POST(request: Request) {

    const formData = await request.json();

    const app_env = process.env.NEXT_PUBLIC_APP_ENV;
    const appUrl = getAppUrl();

    // SSLCommerz sends the customer back with a POST request, which a page cannot
    // receive. So these URLs point at route handlers, which then redirect (GET) to the pages.
    const sslcommerzData = new URLSearchParams({
        store_id: SSL_STORE_ID,
        store_passwd: SSL_STORE_PASSWORD,

        total_amount: String(formData.total_amount),
        currency: "BDT",
        tran_id: String(formData.tran_id),

        success_url: `${appUrl}/api/payment/sslcommerz/success`,
        fail_url: `${appUrl}/api/payment/sslcommerz/fail`,
        cancel_url: `${appUrl}/api/payment/sslcommerz/cancel`,

        shipping_method: "NO",
        product_name: "Multiple Product",
        product_category: "General",
        product_profile: "general",

        cus_name: formData.cus_name ?? "",
        cus_email: formData.cus_email || "customer@example.com",
        cus_add1: formData.cus_add1 ?? "",
        cus_city: formData.cus_city ?? "",
        cus_postcode: "1000",
        cus_country: "Bangladesh",
        cus_phone: formData.cus_phone ?? ""
    })

    try {
        const res = await fetch(`${SSL_BASE_URL}/gwprocess/v4/api.php`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: sslcommerzData
        })

        const responseFromSsl = await res.json();

        if (responseFromSsl.status !== "SUCCESS" || !responseFromSsl.GatewayPageURL) {
            return Response.json({
                status: false,
                error: app_env === "local" ? responseFromSsl.failedreason : "Payment Fail",
            })
        }

        return Response.json({
            status: true,
            gatewayUrl: responseFromSsl.GatewayPageURL,
        })
    } catch (error) {

        return Response.json({
            status: false,
            error: app_env === "local" ? String(error) : "Payment Fail",
        })
    }

}
