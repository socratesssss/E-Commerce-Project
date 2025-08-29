"use client";

// mobile bottom navber
import Link from "next/link";
import { House, Search, ShoppingCart, Truck } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import SearchBox from "./SearchBox";

const BotNavMob = () => {
  // Get cart items from Redux store and calculate total quantity
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const totalQuantity = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  
  // State to control search overlay visibility
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close search when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearch(false);
      }
    };

    if (showSearch) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showSearch]);

  // Close search after a search is completed
  const handleSearchComplete = () => {
    setShowSearch(false);
  };

  return (
    <>
      <div className="md:hidden pt-20">
        {/* Fixed bottom navigation bar */}
        <div className="fixed bottom-0 z-50 w-full bg-gray-100 border-t">
          {/* Grid layout for navigation items */}
          <ul className="grid grid-cols-4 py-2 justify-center text-gray-800 font-medium">
            {/* Orders link */}
            <li className="flex justify-center items-center">
              <Link href="/orders" className="flex justify-center items-center flex-col">
                <Truck />
                <p className="text-[10px]">Orders</p>
              </Link>
            </li>

            {/* Search button - toggles search overlay */}
            <li className="flex justify-center items-center">
              <button onClick={() => setShowSearch((prev) => !prev)} aria-label="Open Search">
                <Search />
              </button>
            </li>

            {/* Home link */}
            <li className="flex justify-center items-center">
              <Link href="/">
                <House />
              </Link>
            </li>

            {/* Cart link with quantity badge */}
            <li className="flex justify-center items-center ">
              <Link href="/all-carts" className="relative" aria-label="Cart">
                <ShoppingCart className="w-5 h-5 text-gray-800 hover:text-black" />
                {/* Animated cart quantity badge */}
                <AnimatePresence>
                  {totalQuantity > 0 && (
                    <motion.div
                      key={totalQuantity}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      className="absolute -top-2 -left-2 w-4 h-4 bg-[#F35C7A] rounded-full text-white text-[8px] flex items-center justify-center font-medium"
                    >
                      {totalQuantity}
                    </motion.div>
                  )}
                </AnimatePresence>
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Search overlay - appears when search button is clicked */}
      {showSearch && (
        <div className="fixed inset-0 z-40 flex justify-center items-start bg-gray-900/45">
          <div
            ref={searchRef}
            className="bg-white p-4 rounded-md shadow-lg w-full max-w-md relative z-50"
          >
            <SearchBox onSearchComplete={handleSearchComplete} />
            {/* Close button for search overlay */}
            <button
              onClick={() => setShowSearch(false)}
              className="absolute top-5 right-5 text-gray-600 hover:text-gray-900"
              aria-label="Close Search"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default BotNavMob;