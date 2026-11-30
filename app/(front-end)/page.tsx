import LatestProduct from "@/components/front-end/pages/home/latest-product";
import { ProductType } from "@/types/product";
import { getProductsWithRange } from "@/utils/db/getProducts";


export const products: ProductType[] = [
  {
    id: 1,
    title: "Premium Cotton Panjabi",
    slug: "premium-cotton-panjabi",
    image: "/products/panjabi-img.png",
    featured: true,
    price_and_size: [
      { id: 1, product_id: 1, size: "M", price: 1200 },
      { id: 2, product_id: 1, size: "L", price: 1300 },
      { id: 3, product_id: 1, size: "XL", price: 1400 }
    ],
    product_prices: [
      { id: 1, product_id: 1, size: "M", price: 1200 },
      { id: 2, product_id: 1, size: "L", price: 1300 },
      { id: 3, product_id: 1, size: "XL", price: 1400 }
    ],
    discount: 10,
    discount_type: "percent",
    short_description: "Comfortable premium cotton panjabi for everyday wear.",
    details: "Made with high-quality cotton fabric, featuring a stylish design and comfortable fitting."
  },
  {
    id: 2,
    title: "Classic White Panjabi",
    slug: "classic-white-panjabi",
    image: "/products/panjabi-img.png",
    featured: true,
    price_and_size: [
      { id: 4, product_id: 2, size: "M", price: 1100 },
      { id: 5, product_id: 2, size: "L", price: 1200 },
      { id: 6, product_id: 2, size: "XL", price: 1300 }
    ],
    product_prices: [
      { id: 4, product_id: 2, size: "M", price: 1100 },
      { id: 5, product_id: 2, size: "L", price: 1200 },
      { id: 6, product_id: 2, size: "XL", price: 1300 }
    ],
    discount: 15,
    discount_type: "percent",
    short_description: "Elegant white panjabi with a timeless look.",
    details: "A classic white panjabi suitable for Eid, Jummah, and special occasions."
  },
  {
    id: 3,
    title: "Black Premium Panjabi",
    slug: "black-premium-panjabi",
    image: "/products/panjabi-img.png",
    featured: false,
    price_and_size: [
      { id: 7, product_id: 3, size: "M", price: 1500 },
      { id: 8, product_id: 3, size: "L", price: 1600 },
      { id: 9, product_id: 3, size: "XL", price: 1700 }
    ],
    product_prices: [
      { id: 7, product_id: 3, size: "M", price: 1500 },
      { id: 8, product_id: 3, size: "L", price: 1600 },
      { id: 9, product_id: 3, size: "XL", price: 1700 }
    ],
    discount: 200,
    discount_type: "fixed",
    short_description: "Stylish black panjabi with premium finishing.",
    details: "Designed with premium fabric, elegant buttons, and a modern collar."
  },
  {
    id: 4,
    title: "Navy Blue Casual Panjabi",
    slug: "navy-blue-casual-panjabi",
    image: "/products/panjabi-img.png",
    featured: false,
    price_and_size: [
      { id: 10, product_id: 4, size: "M", price: 1000 },
      { id: 11, product_id: 4, size: "L", price: 1100 },
      { id: 12, product_id: 4, size: "XL", price: 1200 }
    ],
    product_prices: [
      { id: 10, product_id: 4, size: "M", price: 1000 },
      { id: 11, product_id: 4, size: "L", price: 1100 },
      { id: 12, product_id: 4, size: "XL", price: 1200 }
    ],
    discount: 5,
    discount_type: "percent",
    short_description: "A casual navy blue panjabi for daily use.",
    details: "Lightweight and breathable fabric with a comfortable regular fit."
  },
];





export default async function Home() {


  const { data, error } = await getProductsWithRange(0, 12);

  if (error) {
    return (
      <div className="p-6 border text-center">{error?.message ?? "Something Error"}</div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="p-6 border text-center">No Product Found</div>
    )
  }


  return (
    <>
      <LatestProduct products={data} />
      {/* <FeaturedProducts products={products} /> */}
    </>
  )
}
