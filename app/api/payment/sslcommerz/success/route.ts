import { getOrderById } from "@/src/lib/orders";
import { getAppUrl, isValidPayment, validateSSLPayment } from "@/src/lib/sslcommerz";
import { NextResponse } from "next/server";

// SSLCommerz POSTs to this URL after a successful payment.
export async function POST(request: Request) {
    const appUrl = getAppUrl();

    const failRedirect = (tranId?: string, reason?: string) => {
        const url = new URL("/order/fail", appUrl);
        if (tranId) url.searchParams.set("tran_id", tranId);
        if (reason) url.searchParams.set("error", reason);
        return NextResponse.redirect(url, 303);
    };

    try {
        const formData = await request.formData();

        const valId = formData.get("val_id")?.toString();
        const tranId = formData.get("tran_id")?.toString();

        if (!valId || !tranId) {
            return failRedirect(tranId, "Missing payment information");
        }

        const payment = await validateSSLPayment(valId);

        if (!isValidPayment(payment) || payment.tran_id !== tranId) {
            return failRedirect(tranId, "Payment could not be verified");
        }

        // tran_id is the order id (see cartClient.tsx)
        const order = await getOrderById(payment.tran_id);

        if (!order) {
            return failRedirect(tranId, "Order not found");
        }

        if (Number(order.total_amount) !== Number(payment.currency_amount ?? payment.amount)) {
            return failRedirect(tranId, "Paid amount does not match the order");
        }

        // TODO: mark the order as paid here (e.g. update orders set payment_status = 'paid')
        // once the orders table has such a column, and skip it if already processed.

        const url = new URL("/order/success", appUrl);
        url.searchParams.set("tran_id", payment.tran_id);
        url.searchParams.set("val_id", payment.val_id);

        return NextResponse.redirect(url, 303);

    } catch (error) {
        console.error(error);
        return failRedirect(undefined, "Something went wrong");
    }
}
