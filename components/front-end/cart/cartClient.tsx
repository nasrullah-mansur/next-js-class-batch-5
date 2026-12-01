"use client";

import CartItems from '@/components/front-end/pages/cart/cartItems';
import CustomerInfo from '@/components/front-end/pages/cart/customerInfo';
import OrderSummery from '@/components/front-end/pages/cart/orderSummery';
import Container from '@/components/ui/container';
import { useCartStore } from '@/providers/cartProvider';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';

export default function CartClient() {

    const router = useRouter();

    const appUrl = "http://localhost:3000/"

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


        const sslcommerzData = {
            store_id: "webde6b0ebdd167396",
            store_passwd: "EhI2v4CCGnWt",

            total_amount: data.total_amount,
            currency: "BDT",
            tran_id: data.id,

            success_url: `${appUrl}/order/success`,
            fail_url: `${appUrl}/order/fail`,
            cancel_url: `${appUrl}/order/cancel`,

            shipping_method: "NO",
            product_name: "Multiple Product",
            product_category: "General",
            product_profile: "general",

            cus_name: data.name,
            cus_email: "",
            cus_add1: data.full_address,
            cus_city: data.district,
            cus_postcode: "1000",
            cus_country: "Bangladesh",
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

                router.push(responseJson.sslRes.GatewayPageURL);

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
