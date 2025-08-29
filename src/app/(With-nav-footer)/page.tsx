"use client";

import React, { useEffect, useState } from "react";
import ProductCard from "../components/Card";
import Banner from "../components/Banner";
import ProductFilter from "../components/categoryfilterring";
import Pagination from "../components/Pagination";
import { getVisitorId } from "@/utils/fingerprint";

type ProductColor = {
  color: string;
  images: string[];
};

type Product = {
  _id: string;
  name: string;
  price: number;
  discountPrice?: number;
  category: string;
  images: string[];
  inStock: boolean;
  miniDescription: string;
  description?: string;
  productColors?: ProductColor[];
};

type Filters = {
  categories: string[];
  minPrice: number;
  maxPrice: number;
  sortOrder: "lowToHigh" | "highToLow" | "";
};

// A skeleton component to provide visual feedback while product data is loading.
// This improves user experience by showing that content is on its way.
const ProductCardSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden p-2 animate-pulse">
      {/* Image placeholder */}
      <div className="w-full aspect-[4/3] bg-gray-200 rounded-lg"></div>
      
      {/* Content placeholder */}
      <div className="py-2 mt-2 space-y-2">
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        <div className="h-8 bg-gray-200 rounded-full mt-2"></div>
      </div>
    </div>
  );
};

const HomePage = () => {
  const port  = process.env.NEXT_PUBLIC_API_BASE_URL;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  const searchTerm = ''; // NOTE: This is hardcoded. It would typically come from a search input state.
  const [filters, setFilters] = useState<Filters>({
    categories: [],
    minPrice: 0,
    maxPrice: Infinity,
    sortOrder: "",
  });

  // IMPORTANT: This effect resets the pagination to the first page whenever filters are changed.
  // This ensures users don't see a blank page if they are on a high page number that doesn't exist with the new filter results.
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  // This effect is responsible for fetching products from the API whenever the page, filters, or search term change.
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      // Dynamically builds the query string based on the current state of filters and pagination.
      const query = new URLSearchParams();

      query.append("page", currentPage.toString());
      query.append("limit", itemsPerPage.toString());

      if (filters.categories.length > 0) {
        query.append("categories", filters.categories.join(","));
      }
      query.append("minPrice", filters.minPrice.toString());
      query.append("maxPrice", filters.maxPrice.toString());
      query.append("sortOrder", filters.sortOrder);

      if (searchTerm.trim()) {
        query.append("q", searchTerm.trim());
      }

      try {
        const res = await fetch(`${port}/api/product?${query.toString()}`);
        const data = await res.json();

        setProducts(data.products || []);
        setTotalPages(data.totalPages || 1);
      } catch (error) {
        // CHECK: This `console.error` is suitable for development. For production,
        // it's better to use a dedicated logging service to track client-side fetch errors.
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [currentPage, filters, searchTerm, port]);

  // This effect tracks unique visitor IDs using browser fingerprinting.
  // It runs once when the component mounts.
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const visitorId = await getVisitorId();

        // This check is important to prevent the tracking call from firing twice in development
        // due to React's StrictMode, which intentionally double-invokes effects to find bugs.
        if (!mounted) return;

        await fetch(`${port}/api/visit/track`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId }),
          // `keepalive` allows the request to complete even if the user navigates away from the page.
          keepalive: true 
        });
      } catch (err) {
        console.error('Failed to track visit', err);
      }
    })();

    // Cleanup function: sets `mounted` to false when the component unmounts.
    return () => { mounted = false; };
  }, [port]);


  return (
    <div>
      <Banner />
      <ProductFilter onFilterChange={setFilters} />

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 mx-auto px-4 md:px-6 py-10 container gap-3">
        {/* This block handles three distinct UI states: */}
        {loading ? (
          // 1. Loading state: Shows skeleton cards.
          Array.from({ length: itemsPerPage }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))
        ) : products.length > 0 ? (
          // 2. Success state: Renders the product cards.
          products.map((item) => (
            <ProductCard
              key={item._id}
              id={item._id}
              images={item.images}
              name={item.name}
              inStock={item.inStock}
              discountPrice={item.discountPrice}
              price={item.price}
            />
          ))
        ) : (
          // 3. Empty state: Shows a message when no products match the filters.
          <p className="text-center col-span-full text-gray-500">
            No products found.
          </p>
        )}
      </div>

      {!loading && totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};

export default HomePage;