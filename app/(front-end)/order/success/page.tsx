/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function PaymentSuccessPage() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get("orderId");

    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!orderId) {
            setError("Order ID not found");
            setLoading(false);
            return;
        }

        const getOrder = async () => {
            try {
                const response = await fetch(
                    `/api/orders/${encodeURIComponent(orderId)}`
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message);
                }

                setOrder(result.order);

            } catch (error) {
                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to fetch order"
                );
            } finally {
                setLoading(false);
            }
        };

        getOrder();
    }, [orderId]);

    if (loading) return <p>Loading order...</p>;

    if (error) return <p>{error}</p>;

    return (
        <div>
            <h1>Payment Successful!</h1>

            <p>Order ID: {order.id}</p>
            <p>Total: {order.total_amount} BDT</p>
            <p>Order Status: {order.status}</p>

            <h2>Order Items</h2>

            {order.order_items?.map((item: any) => (
                <div key={item.id}>
                    <p>{item.products?.title}</p>
                    <p>Quantity: {item.quantity}</p>
                    <p>Price: {item.price} BDT</p>
                </div>
            ))}
        </div>
    );
}
