import EditProductForm from "@/components/back-end/product/edit/edit-product-form";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export default async function Edit({ params }: { params: Promise<{ id: number }> }) {

    const { id } = await params;

    const cookie = await cookies();

    const db = createClient(cookie);

    const { data, error } = await db
        .from("products")
        .select(`*, product_prices(*), product_images(*)`)
        .eq("id", id)
        .maybeSingle();



    if (error) {
        return (
            <div className="text-center border p-6">Something error {error?.message}</div>
        )
    }


    if (!data) {
        return (
            <div className="text-center border p-6">No product found</div>
        )
    }





    return (
        <div>

            <EditProductForm product={data} />

        </div>
    )
}
