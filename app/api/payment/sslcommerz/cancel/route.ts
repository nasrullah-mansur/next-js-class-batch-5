import { getAppUrl } from "@/src/lib/sslcommerz";
import { NextResponse } from "next/server";

// SSLCommerz POSTs here when the customer cancels. Redirect (303 → GET) to the cancel page.
export async function POST(request: Request) {
    const url = new URL("/order/cancel", getAppUrl());

    try {
        const formData = await request.formData();
        const tranId = formData.get("tran_id")?.toString();

        if (tranId) url.searchParams.set("tran_id", tranId);
    } catch (error) {
        console.error(error);
    }

    return NextResponse.redirect(url, 303);
}
