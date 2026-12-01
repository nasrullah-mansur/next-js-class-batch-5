'use client';

import { useSearchParams } from "next/navigation";

export default function OrderSuccess() {

    const searchParams = useSearchParams();
    const tran_id = searchParams.get("tran_id");

    console.log(tran_id);



    return (
        <div>OrderSuccess</div>
    )
}
