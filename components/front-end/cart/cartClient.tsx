"use client";

import CartItems from '@/components/front-end/pages/cart/cartItems';
import CustomerInfo from '@/components/front-end/pages/cart/customerInfo';
import OrderSummery from '@/components/front-end/pages/cart/orderSummery';
import Container from '@/components/ui/container';
import { useCartStore } from '@/providers/cartProvider';
import { createClient } from '@/utils/supabase/client';
import { useState } from 'react';
import { toast } from 'react-toastify';

export default function CartClient() {

    const { carts } = useCartStore(store => store);
    const [customer, setCustomer] = useState({
        name: "",
        phone: "",
        district: "",
        thana: "",
        full_address: ""
    });

    const deliveryCharge = 85;

    const subTotal = carts.reduce((total, current) => {
        return total + (current.discountPrice * current.quantity);
    }, 0);


    const handleOrder = async () => {

        const db = createClient();

        const { data, error } = await db.from("orders")
            .insert({
                name: customer.name,
                phone: customer.phone,
                district: customer.district,
                thana: customer.thana,
                full_address: customer.full_address,
                total_amount: subTotal + deliveryCharge,
                products: JSON.stringify(carts),
            })
            .select()
            .maybeSingle();


        if (error) {
            toast.error("Something error")
            return;
        };


        // Store credentials and success/fail/cancel URLs are set on the server (/api/order).
        const sslcommerzData = {
            total_amount: data.total_amount,
            tran_id: data.id,

            cus_name: data.name,
            cus_add1: data.full_address,
            cus_city: data.district,
            cus_phone: data.phone
        }

        if (!error) {

            const res = await fetch("/api/order", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(sslcommerzData)
            })


            const responseJson = await res.json();

            if (!responseJson.status) {
                toast.error("something error");

                return;
            }

            if (responseJson.status) {

                // External URL: do a full page navigation to the SSLCommerz gateway
                window.location.href = responseJson.gatewayUrl;

            }



        }




    }


    return (
        <Container className="px-[20px] my-6">
            <div className="grid grid-cols-12 gap-x-5">
                <div className="col-span-8">
                    <h1 className="text-3xl font-bold mb-4">Our Carts</h1>

                    <CartItems />

                    <h2 className="text-2xl py-6 font-semibold">Customer Information</h2>


                    <CustomerInfo customer={customer} setCustomer={setCustomer} />
                </div>
                <div className="col-span-4">


                    <OrderSummery onOrder={handleOrder} />

                </div>
            </div>
        </Container>
    )
}
