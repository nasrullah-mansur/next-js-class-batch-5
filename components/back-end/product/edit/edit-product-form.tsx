/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "react-toastify";

import { productSize } from "@/data/produt-size";
import { editProductSchema, type EditProductFormValues } from "@/lib/validations/product-schema";

import type { ProductType } from "@/types/product";
import type { ProductImageType } from "@/types/product_image";
import type { ProductPriceType } from "@/types/product_price";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { FileUploader } from "@/components/ui/file-uploader";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

type ProductSize = "S" | "M" | "L" | "XL" | "XXL";

interface EditProductFormProps {
    product: ProductType;
}

export default function EditProductForm({
    product,
}: EditProductFormProps) {
    const router = useRouter();

    // Existing main image URL
    const [existingImage, setExistingImage] = useState<string | null>(
        product.image || null
    );

    // Existing gallery images
    const [existingGallery, setExistingGallery] = useState<ProductImageType[]>(
        product.product_galleries ?? product.product_images ?? []
    );

    // Convert database data into form-compatible values.
    const getDefaultValues = (): EditProductFormValues => ({
        id: product.id,
        title: product.title,
        slug: product.slug,
        image: undefined,
        product_image_gallery: [],
        featured: product.featured,
        price_and_size: (
            product.price_and_size?.length
                ? product.price_and_size
                : product.product_prices ?? []
        ).map((item: ProductPriceType) => ({
            id: item.id,
            product_id: item.product_id,
            size: item.size as ProductSize,
            price: item.price,
        })),
        discount: product.discount ?? 0,
        discount_type: product.discount_type,
        short_description: product.short_description,
        details: product.details ?? "",
    });

    const form = useForm<EditProductFormValues>({
        resolver: zodResolver(editProductSchema),
        defaultValues: getDefaultValues(),
    });

    const {
        fields: galleryFields,
        append: appendGallery,
        remove: removeGallery,
    } = useFieldArray({
        control: form.control,
        name: "product_image_gallery",
    });

    const {
        fields: priceFields,
        append: appendPrice,
        remove: removePrice,
    } = useFieldArray({
        control: form.control,
        name: "price_and_size",
    });

    // Reset form when the selected product changes.
    useEffect(() => {
        form.reset(getDefaultValues());

        setExistingImage(product.image || null);

        setExistingGallery(
            product.product_galleries ?? product.product_images ?? []
        );
    }, [product]);

    // Remove existing gallery image.
    const removeExistingGallery = (id: number) => {
        setExistingGallery((prev) =>
            prev.filter((image) => image.id !== id)
        );
    };

    // Restore original values.
    const handleReset = () => {
        form.reset(getDefaultValues());

        setExistingImage(product.image || null);

        setExistingGallery(
            product.product_galleries ?? product.product_images ?? []
        );
    };

    const onSubmit = async (data: EditProductFormValues) => {
        try {
            // At least one main image must exist.
            if (!existingImage && !data.image) {
                toast.error("Please select a main product image.");
                return;
            }

            // At least one gallery image must exist.
            const newGalleryImages = data.product_image_gallery
                .filter((item) => item.src instanceof File);

            if (existingGallery.length === 0 && newGalleryImages.length === 0) {
                toast.error("Please add at least one gallery image.");
                return;
            }

            const formData = new FormData();

            formData.append("id", String(product.id));
            formData.append("title", data.title);
            formData.append("slug", data.slug);
            formData.append("featured", String(data.featured));
            formData.append("discount", String(data.discount));
            formData.append("discount_type", data.discount_type);
            formData.append("short_description", data.short_description);
            formData.append("details", data.details);

            // Preserve existing price IDs.
            formData.append(
                "price_and_size",
                JSON.stringify(data.price_and_size)
            );

            // Existing main image.
            formData.append(
                "existing_image",
                existingImage ?? ""
            );

            // New main image (only if selected).
            if (data.image instanceof File) {
                formData.append("image", data.image);
            }

            // Existing gallery images that were not removed.
            formData.append(
                "existing_gallery",
                JSON.stringify(existingGallery)
            );

            // Newly uploaded gallery images.
            newGalleryImages.forEach(({ src }) => {
                if (src instanceof File) {
                    formData.append("product_image_gallery", src);
                }
            });

            const response = await fetch(`/api/product`, {
                method: "PATCH",
                body: formData,
            });

            const responseData = await response.json();

            if (!response.ok || !responseData.status) {
                throw new Error(
                    responseData.message || "Failed to update product."
                );
            }

            toast.success(
                responseData.message || "Product updated successfully!"
            );

            router.push("/back-end/products");
            router.refresh();

        } catch (error) {
            console.error("Update product error:", error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong!"
            );
        }
    };

    const errors = form.formState.errors;

    return (
        <form
            id="edit-product-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6"
        >
            {/* Basic Information */}
            <Card>
                <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                    <CardDescription>
                        Update your product information.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <FieldGroup>
                        <Field data-invalid={!!errors.title}>
                            <FieldLabel>Product Title</FieldLabel>
                            <Input
                                placeholder="Enter product title"
                                {...form.register("title")}
                            />
                            {errors.title && (
                                <FieldError errors={[errors.title]} />
                            )}
                        </Field>

                        <Field data-invalid={!!errors.slug}>
                            <FieldLabel>Product Slug</FieldLabel>
                            <Input
                                placeholder="product-slug"
                                {...form.register("slug")}
                            />
                            {errors.slug && (
                                <FieldError errors={[errors.slug]} />
                            )}
                        </Field>

                        {/* Existing Main Image */}
                        <Field>
                            <FieldLabel>Current Main Image</FieldLabel>

                            {existingImage ? (
                                <div className="relative w-fit">
                                    <img
                                        src={existingImage}
                                        alt={product.title}
                                        className="h-32 w-32 rounded-md border object-cover"
                                    />

                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="destructive"
                                        className="absolute -right-2 -top-2 h-7 w-7"
                                        onClick={() => setExistingImage(null)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No existing main image.
                                </p>
                            )}
                        </Field>

                        {/* Replace Main Image */}
                        <Controller
                            name="image"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel>
                                        Replace Main Product Image
                                    </FieldLabel>

                                    <FileUploader
                                        value={field.value}
                                        onChange={field.onChange}
                                        maxSize={MAX_IMAGE_SIZE}
                                    />

                                    {field.value && (
                                        <p className="text-sm text-muted-foreground">
                                            {field.value.name}
                                        </p>
                                    )}

                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )}
                        />

                        <Controller
                            name="featured"
                            control={form.control}
                            render={({ field }) => (
                                <Field
                                    orientation="horizontal"
                                    className="rounded-md border p-4"
                                >
                                    <Checkbox
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />

                                    <div className="space-y-1">
                                        <FieldLabel>Featured Product</FieldLabel>
                                        <FieldDescription>
                                            Display this product as a featured item.
                                        </FieldDescription>
                                    </div>
                                </Field>
                            )}
                        />
                    </FieldGroup>
                </CardContent>
            </Card>

            {/* Existing Gallery */}
            <Card>
                <CardHeader>
                    <CardTitle>Product Image Gallery</CardTitle>
                    <CardDescription>
                        Manage your existing product images.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    {existingGallery.length > 0 ? (
                        <div className="flex flex-wrap gap-4">
                            {existingGallery.map((image) => (
                                <div
                                    key={image.id}
                                    className="relative"
                                >
                                    <img
                                        src={image.src}
                                        alt={image.alt || product.title}
                                        className="h-28 w-28 rounded-md border object-cover"
                                    />

                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="destructive"
                                        className="absolute -right-2 -top-2 h-7 w-7"
                                        onClick={() =>
                                            removeExistingGallery(image.id)
                                        }
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            No existing gallery images.
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* New Gallery Images */}
            <Card>
                <CardHeader>
                    <CardTitle>Add New Gallery Images</CardTitle>
                    <CardDescription>
                        Upload additional product images.
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                    {galleryFields.map((item, index) => (
                        <div
                            key={item.id}
                            className="flex items-start gap-3"
                        >
                            <div className="flex-1">
                                <Controller
                                    name={`product_image_gallery.${index}.src`}
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel>
                                                New Gallery Image {index + 1}
                                            </FieldLabel>

                                            <FileUploader
                                                value={field.value}
                                                onChange={field.onChange}
                                                maxSize={MAX_IMAGE_SIZE}
                                            />

                                            {fieldState.invalid && (
                                                <FieldError
                                                    errors={[fieldState.error]}
                                                />
                                            )}
                                        </Field>
                                    )}
                                />
                            </div>

                            <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                onClick={() => removeGallery(index)}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}

                    <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                            appendGallery({ src: undefined, alt: "" })
                        }
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Gallery Image
                    </Button>
                </CardContent>
            </Card>

            {/* Size and Pricing */}
            <Card>
                <CardHeader>
                    <CardTitle>Size & Pricing</CardTitle>
                    <CardDescription>
                        Update prices for different sizes.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <FieldGroup>
                        {priceFields.map((item, index) => (
                            <div
                                key={item.id}
                                className="grid grid-cols-1 gap-4 rounded-md border p-4 sm:grid-cols-[1fr_1fr_auto]"
                            >
                                <Controller
                                    name={`price_and_size.${index}.size`}
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel>Size</FieldLabel>

                                            <Select
                                                value={field.value}
                                                onValueChange={field.onChange}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select size" />
                                                </SelectTrigger>

                                                <SelectContent>
                                                    {productSize.map((size) => (
                                                        <SelectItem
                                                            key={size}
                                                            value={size}
                                                        >
                                                            {size}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>

                                            {fieldState.invalid && (
                                                <FieldError
                                                    errors={[fieldState.error]}
                                                />
                                            )}
                                        </Field>
                                    )}
                                />

                                <Controller
                                    name={`price_and_size.${index}.price`}
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel>Price (৳)</FieldLabel>

                                            <Input
                                                type="number"
                                                min="1"
                                                value={field.value ?? ""}
                                                onChange={(event) =>
                                                    field.onChange(
                                                        event.target.value === ""
                                                            ? undefined
                                                            : Number(event.target.value)
                                                    )
                                                }
                                            />

                                            {fieldState.invalid && (
                                                <FieldError
                                                    errors={[fieldState.error]}
                                                />
                                            )}
                                        </Field>
                                    )}
                                />

                                <div className="flex items-end">
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        disabled={priceFields.length === 1}
                                        onClick={() => removePrice(index)}
                                    >
                                        Remove
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </FieldGroup>

                    <Button
                        type="button"
                        variant="outline"
                        className="mt-4"
                        onClick={() =>
                            appendPrice({ size: "M", price: 0 })
                        }
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Size & Price
                    </Button>

                    {errors.price_and_size?.message && (
                        <p className="mt-2 text-sm text-destructive">
                            {errors.price_and_size.message}
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* Discount */}
            <Card>
                <CardHeader>
                    <CardTitle>Discount Information</CardTitle>
                    <CardDescription>
                        Configure product discounts.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Controller
                            name="discount"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel>Discount Value</FieldLabel>

                                    <Input
                                        type="number"
                                        min="0"
                                        value={field.value ?? ""}
                                        onChange={(event) =>
                                            field.onChange(
                                                event.target.value === ""
                                                    ? undefined
                                                    : Number(event.target.value)
                                            )
                                        }
                                    />

                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )}
                        />

                        <Controller
                            name="discount_type"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel>Discount Type</FieldLabel>

                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select discount type" />
                                        </SelectTrigger>

                                        <SelectContent>
                                            <SelectItem value="percent">
                                                Percentage (%)
                                            </SelectItem>
                                            <SelectItem value="fixed">
                                                Fixed Amount (৳)
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>

                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )}
                        />
                    </FieldGroup>
                </CardContent>
            </Card>

            {/* Description */}
            <Card>
                <CardHeader>
                    <CardTitle>Product Description</CardTitle>
                    <CardDescription>
                        Update product descriptions and details.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <FieldGroup>
                        <Field data-invalid={!!errors.short_description}>
                            <FieldLabel>Short Description</FieldLabel>

                            <Textarea
                                rows={3}
                                placeholder="Write a short product description..."
                                {...form.register("short_description")}
                            />

                            {errors.short_description && (
                                <FieldError errors={[errors.short_description]} />
                            )}
                        </Field>

                        <Field data-invalid={!!errors.details}>
                            <FieldLabel>Product Details</FieldLabel>

                            <Textarea
                                rows={6}
                                placeholder="Write complete product details..."
                                {...form.register("details")}
                            />

                            {errors.details && (
                                <FieldError errors={[errors.details]} />
                            )}
                        </Field>
                    </FieldGroup>
                </CardContent>
            </Card>

            {/* Form Actions */}
            <Card>
                <CardFooter className="justify-end gap-3 pt-6">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleReset}
                    >
                        Reset
                    </Button>

                    <Button
                        type="submit"
                        disabled={form.formState.isSubmitting}
                    >
                        {form.formState.isSubmitting
                            ? "Updating..."
                            : "Update Product"}
                    </Button>
                </CardFooter>
            </Card>
        </form>
    );
}
