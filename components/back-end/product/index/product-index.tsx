
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import Pagination from "@/components/shared/pagination";
import { usePagination } from "@/hooks/use-pagination";

import { ProductType } from "@/types/product";
import { ProductPriceType } from "@/types/product_price";
import { createClient } from "@/utils/supabase/client";
import { Trash2Icon } from "lucide-react";
import Link from "next/link";

const db = createClient();
const ITEMS_PER_PAGE = 3;

export default function ProductIndex() {
    const [products, setProducts] = useState<ProductType[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Reusable pagination hook
    const pagination = usePagination({
        totalItems: total,
        pageSize: ITEMS_PER_PAGE,
    });

    const {
        from,
        to,
        currentPage,
        totalPages,
        totalItems,
        startItem,
        endItem,
        pageNumbers,
        setPage,
    } = pagination;


    // Delete item;
    const handleDelete = async (id: number) => {
        const { data, error } = await db.from("products")
            .delete()
            .eq("id", id)
            .select()
            .single();

        console.log(data);

        if (!error) {
            setProducts(prev => {
                return prev.filter(product => product.id !== data.id);
            })
        }


    }

    // Fetch products
    useEffect(() => {
        let cancelled = false;

        const getProducts = async () => {
            setLoading(true);
            setError(null);

            try {
                const { data, error, count } = await db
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

                if (cancelled) return;

                if (error) {
                    throw error;
                }

                const totalCount = count ?? 0;

                // Handle invalid page numbers
                const pages = Math.ceil(totalCount / ITEMS_PER_PAGE);

                if (currentPage > Math.max(pages, 1)) {
                    setPage(Math.max(pages, 1), true);
                    return;
                }

                setProducts((data ?? []) as ProductType[]);
                setTotal(totalCount);

            } catch (err) {
                if (cancelled) return;

                console.error("Product fetching error:", err);

                setError("Failed to load products.");
                setProducts([]);
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        getProducts();

        return () => {
            cancelled = true;
        };
    }, [from, to, currentPage, setPage]);

    return (
        <div className="space-y-4">

            {/* Products Table */}
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[100px]">
                            ID
                        </TableHead>

                        <TableHead>Image</TableHead>

                        <TableHead>Title</TableHead>

                        <TableHead>Size & Price</TableHead>

                        <TableHead>Gallery Items</TableHead>

                        <TableHead>Is Featured</TableHead>

                        <TableHead className="text-right">
                            Action
                        </TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {loading ? (
                        <TableRow>
                            <TableCell
                                colSpan={7}
                                className="py-8 text-center"
                            >
                                Loading products...
                            </TableCell>
                        </TableRow>
                    ) : error ? (
                        <TableRow>
                            <TableCell
                                colSpan={7}
                                className="py-8 text-center text-red-500"
                            >
                                {error}
                            </TableCell>
                        </TableRow>
                    ) : products.length === 0 ? (
                        <TableRow>
                            <TableCell
                                colSpan={7}
                                className="py-8 text-center"
                            >
                                No products found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        products.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">
                                    {item.id}
                                </TableCell>

                                <TableCell>
                                    <Image
                                        src={item.image}
                                        alt={item.title}
                                        width={80}
                                        height={60}
                                        className="rounded-md object-cover"
                                    />
                                </TableCell>

                                <TableCell>
                                    {item.title}
                                </TableCell>

                                <TableCell>
                                    <div className="flex flex-wrap gap-2">
                                        {item.product_prices?.map(
                                            ({
                                                price,
                                                size,
                                                id,
                                            }: ProductPriceType) => (
                                                <span
                                                    key={id}
                                                    className="inline-block rounded-sm bg-green-300 px-1"
                                                >
                                                    {price} / {size}
                                                </span>
                                            )
                                        )}
                                    </div>
                                </TableCell>

                                <TableCell>
                                    {item.product_images?.length ?? 0} Items
                                </TableCell>

                                <TableCell>
                                    {item.featured ? (
                                        <span className="text-green-500">
                                            Yes
                                        </span>
                                    ) : (
                                        <span className="text-red-500">
                                            No
                                        </span>
                                    )}
                                </TableCell>

                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Button nativeButton={false} size="sm" render={
                                            <Link href={`/back-end/products/edit/${item.id}`}>Edit</Link>
                                        }>

                                        </Button>

                                        {/* Delete button */}
                                        <AlertDialog >
                                            <AlertDialogTrigger
                                                render={<Button variant="destructive">Delete</Button>}
                                            />
                                            <AlertDialogContent size="sm">
                                                <AlertDialogHeader>
                                                    <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
                                                        <Trash2Icon />
                                                    </AlertDialogMedia>
                                                    <AlertDialogTitle>Delete chat?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        This will permanently delete this chat conversation. View{" "}
                                                        <a href="#">Settings</a> delete any memories saved during this chat.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel variant="outline">Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handleDelete(item.id)} variant="destructive">Delete</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            {/* Reusable Pagination */}
            {!loading && !error && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={totalItems}
                    startItem={startItem}
                    endItem={endItem}
                    pageNumbers={pageNumbers as number[]}
                    onPageChange={setPage}
                />
            )}

        </div>
    );
}
