import Container from "@/components/ui/container";
import { getOrderById } from "@/src/lib/orders";
import Link from "next/link";
import { Suspense } from "react";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default function OrderCancel({ searchParams }: { searchParams: SearchParams }) {
    return (
        <Container className="px-[20px] my-10">
            <Suspense fallback={<p>Loading...</p>}>
                <CancelContent searchParams={searchParams} />
            </Suspense>
        </Container>
    );
}

async function CancelContent({ searchParams }: { searchParams: SearchParams }) {
    const params = await searchParams;
    const tranId = typeof params.tran_id === "string" ? params.tran_id : "";

    const order = tranId ? await getOrderById(tranId) : null;

    return (
        <div className="max-w-xl mx-auto text-center space-y-4">
            <h1 className="text-3xl font-bold text-yellow-600">Payment Cancelled</h1>
            <p className="text-gray-600">You cancelled the payment. Your order was not paid.</p>

            {order && (
                <div className="border rounded-lg p-5 text-left">
                    <p><span className="text-gray-500">Order ID:</span> {order.id}</p>
                    <p><span className="text-gray-500">Amount:</span> {order.total_amount} BDT</p>
                </div>
            )}

            <Link href="/cart" className="inline-block bg-black text-white px-6 py-2 rounded">Back to Cart</Link>
        </div>
    );
}
