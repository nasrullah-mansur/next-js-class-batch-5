

export async function POST(request: Request) {

    const formData = await request.json();

    const app_env = process.env.NEXT_PUBLIC_APP_ENV;


    const sslcommerzData = new URLSearchParams({
        store_id: "webde6b0ebdd167396",
        store_passwd: "EhI2v4CCGnWt",

        total_amount: formData.total_amount,
        currency: "BDT",
        tran_id: formData.tran_id,

        success_url: `${formData.success_url}`,
        fail_url: formData.fail_url,
        cancel_url: formData.cancel_url,

        shipping_method: "NO",
        product_name: "Multiple Product",
        product_category: "General",
        product_profile: "general",

        cus_name: formData.name,
        cus_email: "",
        cus_add1: formData.full_address,
        cus_city: formData.district,
        cus_postcode: "1000",
        cus_country: "Bangladesh",
        cus_phone: formData.phone
    })

    try {
        const res = await fetch("https://sandbox.sslcommerz.com/gwprocess/v4/api.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: sslcommerzData
        })

        const responseFromSsl = await res.json();

        return Response.json({
            status: true,
            data: formData,
            sslRes: responseFromSsl
        })
    } catch (error) {

        return Response.json({
            status: false,
            data: formData,
            error: app_env === "local" ? error : "Payment Fail",
        })
    }

}


