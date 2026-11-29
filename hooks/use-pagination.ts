
"use client";

import {
    usePathname,
    useRouter,
    useSearchParams,
} from "next/navigation";
import { useCallback, useEffect, useMemo } from "react";

interface UsePaginationProps {
    totalItems: number;
    pageSize?: number;
    paramName?: string;
}



export function usePagination({
    totalItems,
    pageSize = 10,
    paramName = "page",
}: UsePaginationProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // Get current page from URL
    const rawPage = searchParams.get(paramName);
    const parsedPage = Number(rawPage);

    const currentPage =
        rawPage !== null &&
            Number.isSafeInteger(parsedPage) &&
            parsedPage > 0
            ? parsedPage
            : 1;

    // Calculate pagination
    const totalPages = Math.ceil(totalItems / pageSize);

    const from = (currentPage - 1) * pageSize;
    const to = from + pageSize - 1;

    // Update URL
    const setPage = useCallback(
        (page: number, replace = false) => {
            if (
                !Number.isSafeInteger(page) ||
                page < 1 ||
                page > Math.max(totalPages, 1)
            ) {
                return;
            }

            const params = new URLSearchParams(searchParams.toString());

            params.set(paramName, page.toString());

            const url = `${pathname}?${params.toString()}`;

            if (replace) {
                router.replace(url);
            } else {
                router.push(url);
            }
        },
        [router, pathname, searchParams, paramName, totalPages]
    );

    // Correct invalid URL page
    useEffect(() => {
        if (totalItems > 0 && currentPage > totalPages) {
            setPage(Math.max(totalPages, 1), true);
        }
    }, [totalItems, totalPages, currentPage, setPage]);

    const pageNumbers = useMemo(() => {
        const pages: (number | "...")[] = [];

        if (totalPages <= 7) {
            return Array.from(
                { length: totalPages },
                (_, index) => index + 1
            );
        }

        if (currentPage <= 3) {
            return [1, 2, 3, 4, "...", totalPages];
        }

        if (currentPage >= totalPages - 2) {
            return [
                1,
                "...",
                totalPages - 3,
                totalPages - 2,
                totalPages - 1,
                totalPages,
            ];
        }

        pages.push(
            1,
            "...",
            currentPage - 1,
            currentPage,
            currentPage + 1,
            "...",
            totalPages
        );

        return pages;
    }, [currentPage, totalPages]);

    return {
        currentPage,
        totalPages,
        totalItems,
        pageSize,
        from,
        to,
        pageNumbers,
        hasPreviousPage: currentPage > 1,
        hasNextPage: currentPage < totalPages,

        setPage,

        previousPage: () => setPage(currentPage - 1),
        nextPage: () => setPage(currentPage + 1),

        startItem: totalItems === 0 ? 0 : from + 1,
        endItem: Math.min(to + 1, totalItems),
    };
}
