
import { uploadToCloudinary } from "@/src/lib/cloudinary-upload";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

/* --------------------------------
   Types
--------------------------------- */

type PriceInput = {
    id?: number;
    product_id?: number;
    size: string;
    price: number;
};

type ExistingGalleryInput = {
    id: number;
    src?: string;
    alt?: string;
};

type CloudinaryResponse = {
    url?: string;
    public_id?: string;
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ACCEPTED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

const ALLOWED_SIZES = ["S", "M", "L", "XL", "XXL"];

/* --------------------------------
   Helper Functions
--------------------------------- */

function parseJSON<T>(
    value: FormDataEntryValue | null
): T | null {
    if (typeof value !== "string") return null;

    try {
        return JSON.parse(value) as T;
    } catch {
        return null;
    }
}

function parseNumber(value: FormDataEntryValue | null): number {
    if (typeof value !== "string" || value.trim() === "") {
        return NaN;
    }

    return Number(value);
}

function isValidImage(file: File): boolean {
    return (
        file.size > 0 &&
        file.size <= MAX_IMAGE_SIZE &&
        ACCEPTED_IMAGE_TYPES.includes(file.type)
    );
}

function isValidPriceArray(
    prices: PriceInput[] | null
): prices is PriceInput[] {
    if (!Array.isArray(prices) || prices.length === 0) {
        return false;
    }

    const sizes = prices.map((item) => item.size);

    return (
        prices.every(
            (item) =>
                ALLOWED_SIZES.includes(item.size) &&
                Number.isFinite(item.price) &&
                item.price > 0 &&
                (
                    item.id === undefined ||
                    (
                        Number.isInteger(item.id) &&
                        item.id > 0
                    )
                )
        ) &&
        new Set(sizes).size === sizes.length
    );
}

function isValidProductData(formData: FormData): boolean {
    const title = formData.get("title");
    const slug = formData.get("slug");
    const featured = formData.get("featured");
    const discount = parseNumber(formData.get("discount"));
    const discountType = formData.get("discount_type");
    const shortDescription = formData.get("short_description");
    const details = formData.get("details");

    return (
        typeof title === "string" &&
        title.trim().length >= 3 &&
        title.length <= 150 &&

        typeof slug === "string" &&
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) &&

        (featured === "true" || featured === "false") &&

        Number.isFinite(discount) &&
        discount >= 0 &&

        (
            discountType === "percent" ||
            discountType === "fixed"
        ) &&

        !(
            discountType === "percent" &&
            discount > 100
        ) &&

        typeof shortDescription === "string" &&
        shortDescription.trim().length >= 10 &&
        shortDescription.length <= 300 &&

        typeof details === "string" &&
        details.trim().length >= 10
    );
}

function invalidResponse(message: string, status = 400) {
    return Response.json(
        {
            status: false,
            message,
        },
        { status }
    );
}

/* --------------------------------
   Cloudinary Upload
--------------------------------- */

async function uploadProductImage(
    file: File
): Promise<string> {
    const response = await uploadToCloudinary(file, {
        folder: "products",
        publicId: `product-${crypto.randomUUID()}`,
        overwrite: false,
    }) as CloudinaryResponse;

    if (!response?.url) {
        throw new Error("Cloudinary image upload failed.");
    }

    return response.url;
}

/* =================================
   CREATE PRODUCT
   POST /api/product
================================= */

export async function POST(request: Request) {
    try {
        const cookie = await cookies();
        const db = createClient(cookie);

        const formData = await request.formData();

        // Validate product information.
        if (!isValidProductData(formData)) {
            return invalidResponse("Invalid product information.");
        }

        const image = formData.get("image");

        if (!(image instanceof File) || !isValidImage(image)) {
            return invalidResponse("A valid main product image is required.");
        }

        // Get prices.
        const priceAndSize = parseJSON<PriceInput[]>(
            formData.get("price_and_size")
        );

        if (!isValidPriceArray(priceAndSize)) {
            return invalidResponse("Invalid size and price information.");
        }

        // Get gallery images.
        const galleryFiles = formData
            .getAll("product_image_gallery")
            .filter(
                (item): item is File =>
                    item instanceof File && item.size > 0
            );

        if (galleryFiles.length === 0) {
            return invalidResponse(
                "At least one gallery image is required."
            );
        }

        if (galleryFiles.some((file) => !isValidImage(file))) {
            return invalidResponse("One or more gallery images are invalid.");
        }

        // Upload main image and gallery images.
        const [mainImageUrl, ...galleryUrls] = await Promise.all([
            uploadProductImage(image),
            ...galleryFiles.map(uploadProductImage),
        ]);

        // Insert product.
        const { data: productData, error: productError } = await db
            .from("products")
            .insert({
                title: (formData.get("title") as string).trim(),
                slug: (formData.get("slug") as string).trim(),
                image: mainImageUrl,
                featured: formData.get("featured") === "true",
                discount: parseNumber(formData.get("discount")),
                discount_type: formData.get("discount_type"),
                short_description: (
                    formData.get("short_description") as string
                ).trim(),
                details: (
                    formData.get("details") as string
                ).trim(),
            })
            .select()
            .single();

        if (productError) {
            throw productError;
        }

        // Insert product prices.
        const priceRecords = priceAndSize.map((item) => ({
            size: item.size,
            price: item.price,
            product_id: productData.id,
        }));

        const { error: priceError } = await db
            .from("product_prices")
            .insert(priceRecords);

        if (priceError) {
            throw priceError;
        }

        // Insert gallery images.
        const galleryRecords = galleryUrls.map((url) => ({
            src: url,
            alt: productData.title,
            product_id: productData.id,
        }));

        const { error: galleryError } = await db
            .from("product_images")
            .insert(galleryRecords);

        if (galleryError) {
            throw galleryError;
        }

        return Response.json(
            {
                status: true,
                message: "Product created successfully.",
                data: productData,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("CREATE PRODUCT ERROR:", error);

        return Response.json(
            {
                status: false,
                message:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong while creating product.",
            },
            { status: 500 }
        );
    }
}

/* =================================
   UPDATE PRODUCT
   PATCH /api/product
================================= */

export async function PATCH(request: Request) {

    console.log("this is test");


    try {
        const cookie = await cookies();
        const db = createClient(cookie);

        const formData = await request.formData();

        // Get product ID.
        const productId = parseNumber(formData.get("id"));

        if (!Number.isInteger(productId) || productId <= 0) {
            return invalidResponse("Invalid product ID.");
        }

        // Validate product information.
        if (!isValidProductData(formData)) {
            return invalidResponse("Invalid product information.");
        }

        // Get existing product.
        const { data: existingProduct, error: productFetchError } =
            await db
                .from("products")
                .select("id, image")
                .eq("id", productId)
                .single();

        if (productFetchError || !existingProduct) {
            return invalidResponse("Product not found.", 404);
        }

        // Get prices.
        const priceAndSize = parseJSON<PriceInput[]>(
            formData.get("price_and_size")
        );

        if (!isValidPriceArray(priceAndSize)) {
            return invalidResponse("Invalid size and price information.");
        }

        // Get retained gallery images.
        const existingGallery = parseJSON<ExistingGalleryInput[]>(
            formData.get("existing_gallery")
        );

        if (
            !Array.isArray(existingGallery) ||
            existingGallery.some(
                (item) =>
                    !Number.isInteger(item.id) ||
                    item.id <= 0
            ) ||
            new Set(existingGallery.map((item) => item.id)).size !==
            existingGallery.length
        ) {
            return invalidResponse("Invalid existing gallery information.");
        }

        // Get new main image.
        const imageValue = formData.get("image");

        const newMainImage =
            imageValue instanceof File && imageValue.size > 0
                ? imageValue
                : null;

        if (newMainImage && !isValidImage(newMainImage)) {
            return invalidResponse("Invalid main product image.");
        }

        // Get new gallery images.
        const newGalleryFiles = formData
            .getAll("product_image_gallery")
            .filter(
                (item): item is File =>
                    item instanceof File && item.size > 0
            );

        if (newGalleryFiles.some((file) => !isValidImage(file))) {
            return invalidResponse("One or more gallery images are invalid.");
        }

        // Get current gallery records.
        const { data: currentGallery, error: galleryFetchError } =
            await db
                .from("product_images")
                .select("id")
                .eq("product_id", productId);

        if (galleryFetchError) {
            throw galleryFetchError;
        }

        const currentGalleryIds = (currentGallery ?? []).map(
            (item) => item.id
        );

        const retainedGalleryIds = existingGallery.map(
            (item) => item.id
        );

        // Prevent using another product's gallery images.
        if (
            retainedGalleryIds.some(
                (id) => !currentGalleryIds.includes(id)
            )
        ) {
            return invalidResponse("Invalid gallery image reference.");
        }

        // Get current price records.
        const { data: currentPrices, error: priceFetchError } =
            await db
                .from("product_prices")
                .select("id")
                .eq("product_id", productId);

        if (priceFetchError) {
            throw priceFetchError;
        }

        const currentPriceIds = (currentPrices ?? []).map(
            (item) => item.id
        );

        const submittedPriceIds = priceAndSize
            .filter((item) => item.id !== undefined)
            .map((item) => item.id as number);

        // Prevent updating another product's prices.
        if (
            new Set(submittedPriceIds).size !== submittedPriceIds.length ||
            submittedPriceIds.some(
                (id) => !currentPriceIds.includes(id)
            )
        ) {
            return invalidResponse("Invalid product price reference.");
        }

        // Upload new main image if selected.
        const mainImageUrl = newMainImage
            ? await uploadProductImage(newMainImage)
            : existingProduct.image;

        if (!mainImageUrl) {
            return invalidResponse("A main product image is required.");
        }

        // Upload new gallery images.
        const newGalleryUrls = await Promise.all(
            newGalleryFiles.map(uploadProductImage)
        );

        // At least one gallery image must remain.
        if (
            retainedGalleryIds.length === 0 &&
            newGalleryUrls.length === 0
        ) {
            return invalidResponse(
                "At least one gallery image is required."
            );
        }

        // Update product.
        const { error: updateProductError } = await db
            .from("products")
            .update({
                title: (formData.get("title") as string).trim(),
                slug: (formData.get("slug") as string).trim(),
                image: mainImageUrl,
                featured: formData.get("featured") === "true",
                discount: parseNumber(formData.get("discount")),
                discount_type: formData.get("discount_type"),
                short_description: (
                    formData.get("short_description") as string
                ).trim(),
                details: (
                    formData.get("details") as string
                ).trim(),
            })
            .eq("id", productId);

        if (updateProductError) {
            throw updateProductError;
        }

        // --------------------------------
        // Update existing prices.
        // Insert new prices.
        // --------------------------------

        for (const item of priceAndSize) {
            if (item.id) {
                const { error } = await db
                    .from("product_prices")
                    .update({
                        size: item.size,
                        price: item.price,
                    })
                    .eq("id", item.id)
                    .eq("product_id", productId);

                if (error) throw error;

            } else {
                const { error } = await db
                    .from("product_prices")
                    .insert({
                        size: item.size,
                        price: item.price,
                        product_id: productId,
                    });

                if (error) throw error;
            }
        }

        // Delete removed prices.
        const removedPriceIds = currentPriceIds.filter(
            (id) => !submittedPriceIds.includes(id)
        );

        if (removedPriceIds.length > 0) {
            const { error } = await db
                .from("product_prices")
                .delete()
                .eq("product_id", productId)
                .in("id", removedPriceIds);

            if (error) throw error;
        }

        // --------------------------------
        // Delete removed gallery records.
        // --------------------------------

        const removedGalleryIds = currentGalleryIds.filter(
            (id) => !retainedGalleryIds.includes(id)
        );

        if (removedGalleryIds.length > 0) {
            const { error } = await db
                .from("product_images")
                .delete()
                .eq("product_id", productId)
                .in("id", removedGalleryIds);

            if (error) throw error;
        }

        // --------------------------------
        // Insert new gallery records.
        // --------------------------------

        if (newGalleryUrls.length > 0) {
            const galleryRecords = newGalleryUrls.map((url) => ({
                src: url,
                alt: (formData.get("title") as string).trim(),
                product_id: productId,
            }));

            const { error } = await db
                .from("product_images")
                .insert(galleryRecords);

            if (error) throw error;
        }

        return Response.json(
            {
                status: true,
                message: "Product updated successfully.",
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("UPDATE PRODUCT ERROR:", error);

        return Response.json(
            {
                status: false,
                message:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong while updating product.",
            },
            { status: 500 }
        );
    }
}
