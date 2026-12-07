import Container from "@/components/ui/container";
import { getOrderById } from "@/src/lib/orders";
import { isValidPayment, SSLValidationResponse, validateSSLPayment } from "@/src/lib/sslcommerz";
import Link from "next/link";
import { Suspense } from "react";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default function PaymentSuccessPage({ searchParams }: { searchParams: SearchParams }) {
    return (
        <Container className="px-[20px] my-10">
            <Suspense fallback={<p>Loading order...</p>}>
                <SuccessContent searchParams={searchParams} />
            </Suspense>
        </Container>
    );
}

async function SuccessContent({ searchParams }: { searchParams: SearchParams }) {
    const params = await searchParams;
    const tranId = typeof params.tran_id === "string" ? params.tran_id : "";
    const valId = typeof params.val_id === "string" ? params.val_id : "";

    if (!tranId || !valId) {
        return <ErrorBox message="Payment information not found." />;
    }

    // Validate again on the server: the URL can be edited by anyone,
    // so we only trust what SSLCommerz itself returns.
    let payment: SSLValidationResponse;
    try {
        payment = await validateSSLPayment(valId);
    } catch (error) {
        console.error(error);
        return <ErrorBox message="Could not verify the payment." />;
    }

    if (!isValidPayment(payment) || payment.tran_id !== tranId) {
        return <ErrorBox message="This payment is not valid." />;
    }

    const order = await getOrderById(payment.tran_id);

    if (!order) {
        return <ErrorBox message="Order not found." />;
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center">
                <h1 className="text-3xl font-bold text-green-600">Payment Successful!</h1>
                <p className="text-gray-600 mt-2">Thank you, {order.name}. Your order has been placed.</p>
            </div>

            <section className="border rounded-lg p-5">
                <h2 className="text-xl font-semibold mb-3">Order Information</h2>
                <InfoRow label="Order ID" value={order.id} />
                <InfoRow label="Name" value={order.name} />
                <InfoRow label="Phone" value={order.phone} />
                <InfoRow label="Address" value={`${order.full_address}, ${order.thana}, ${order.district}`} />
                <InfoRow label="Total" value={`${order.total_amount} BDT`} />
            </section>

            <section className="border rounded-lg p-5">
                <h2 className="text-xl font-semibold mb-3">Order Items</h2>
                {order.products.length === 0 && <p className="text-gray-500">No items.</p>}
                {order.products.map((item) => (
                    <div key={`${item.product_id}-${item.price_and_size_id}`} className="flex justify-between py-2 border-b last:border-0">
                        <div>
                            <p className="font-medium">{item.title}</p>
                            <p className="text-sm text-gray-500">Size: {item.size} · Qty: {item.quantity}</p>
                        </div>
                        <p>{item.discountPrice * item.quantity} BDT</p>
                    </div>
                ))}
            </section>

            <section className="border rounded-lg p-5">
                <h2 className="text-xl font-semibold mb-3">Payment Information</h2>
                <InfoRow label="Transaction ID" value={payment.tran_id} />
                <InfoRow label="Bank Transaction ID" value={payment.bank_tran_id} />
                <InfoRow label="Paid Amount" value={`${payment.amount} ${payment.currency}`} />
                <InfoRow label="Payment Method" value={payment.card_type} />
                {payment.card_no && <InfoRow label="Card / Account" value={payment.card_no} />}
                <InfoRow label="Payment Date" value={payment.tran_date} />
                <InfoRow label="Status" value={payment.status} />
            </section>

            <div className="text-center">
                <Link href="/" className="inline-block bg-black text-white px-6 py-2 rounded">Continue Shopping</Link>
            </div>
        </div>
    );
}

function InfoRow({ label, value }: { label: string; value: string | number }) {
    return (
        <div className="flex justify-between py-1">
            <span className="text-gray-500">{label}</span>
            <span className="font-medium text-right">{value}</span>
        </div>
    );
}

function ErrorBox({ message }: { message: string }) {
    return (
        <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold text-red-600">{message}</h1>
            <Link href="/" className="underline">Go to home</Link>
        </div>
    );
}
