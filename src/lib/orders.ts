import { CartType } from "@/types/cart";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export type OrderType = {
    id: number | string;
    name: string;
    phone: string;
    district: string;
    thana: string;
    full_address: string;
    total_amount: number;
    products: CartType[];
    created_at?: string;
};

/** Reads an order by id on the server. `products` is stored as a JSON string, so it is parsed here. */
export async function getOrderById(id: string | number): Promise<OrderType | null> {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error || !data) {
        if (error) console.error(error);
        return null;
    }

    let products: CartType[] = [];
    try {
        products = typeof data.products === "string"
            ? JSON.parse(data.products)
            : (data.products ?? []);
    } catch {
        products = [];
    }

    return { ...data, products };
}
