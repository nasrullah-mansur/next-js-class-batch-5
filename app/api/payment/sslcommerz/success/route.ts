
import { validateSSLPayment } from "@/src/lib/sslcommerz";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const formData = await request.formData();

        const valId = formData.get("val_id")?.toString();

        if (!valId) {
            return NextResponse.redirect(
                new URL("/payment/failed", request.url)
            );
        }

        const payment = await validateSSLPayment(valId);

        if (!["VALID", "VALIDATED"].includes(payment.status)) {
            return NextResponse.redirect(
                new URL("/payment/failed", request.url)
            );
        }

        const cookieStore = await cookies();
        const supabase = createClient(cookieStore);

        // Find payment using verified transaction ID
        const { data: paymentRecord, error } = await supabase
            .from("payments")
            .select("id, order_id, amount, currency, status")
            .eq("tran_id", payment.tran_id)
            .single();

        if (error || !paymentRecord) {
            return NextResponse.redirect(
                new URL("/payment/failed", request.url)
            );
        }

        // Verify amount and currency
        if (
            Number(paymentRecord.amount) !== Number(payment.amount) ||
            paymentRecord.currency !== payment.currency
        ) {
            return NextResponse.redirect(
                new URL("/payment/failed", request.url)
            );
        }

        // TODO: Update payment and order atomically.
        // TODO: Check risk_level and prevent duplicate processing.

        return NextResponse.redirect(
            new URL(
                `/payment/success?orderId=${paymentRecord.order_id}`,
                request.url
            )
        );

    } catch (error) {
        console.error(error);

        return NextResponse.redirect(
            new URL("/payment/failed", request.url)
        );
    }
}
