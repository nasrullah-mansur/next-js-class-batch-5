import { getAppUrl } from "@/src/lib/sslcommerz";
import { NextResponse } from "next/server";

// SSLCommerz POSTs here when the payment fails. Redirect (303 → GET) to the fail page.
export async function POST(request: Request) {
    const url = new URL("/order/fail", getAppUrl());

    try {
        const formData = await request.formData();
        const tranId = formData.get("tran_id")?.toString();
        const error = formData.get("error")?.toString();

        if (tranId) url.searchParams.set("tran_id", tranId);
        if (error) url.searchParams.set("error", error);
    } catch (error) {
        console.error(error);
    }

    return NextResponse.redirect(url, 303);
}
