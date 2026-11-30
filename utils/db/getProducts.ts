"use server";

import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export async function getProductsWithRange(from = 0, to = 20) {

    const db = await supabase();

    const data = await db
        .from("products")
        .select(
            `
            *,
            product_prices(*),
            product_images(*)
        `,
            { count: "exact" }
        )
        .order("id", { ascending: true })
        .range(from, to);

    return data;

}


export async function getSingleProductBySlug(slug: string) {

    const db = await supabase();

    const data = await db
        .from("products")
        .select(
            `
            *,
            product_prices(*),
            product_images(*)
        `
        )
        .eq("slug", slug)
        .maybeSingle();


    return data;
}


export async function relatedProducts(category_name: string) {
    const db = await supabase();

    const data = await db
        .from("products")
        .select(
            `
            *,
            product_prices(*),
            product_images(*)
        `,
            { count: "exact" }
        )

        .order("id", { ascending: true })
        .range(0, 3);

    return data;
}



async function supabase() {
    const cookieStore = await cookies();
    return createClient(cookieStore);
}