"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";

type ApiProduct = {
  _id: string;
  name: string;
  images?: string[]; 
};

type Product = {
  id: string;
  name: string;
  image: string;
};

type SearchBoxProps = {
  onSearchComplete?: () => void;
  onSearch?: (query: string) => void;
  className?: string;
};

const SearchBox: React.FC<SearchBoxProps> = ({ className = "" }) => {
  const port = process.env.NEXT_PUBLIC_API_BASE_URL;
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1); // Track selected suggestion
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`${port}/api/product?q=${query.trim()}&limit=5`);
        const data = await res.json();
        setSuggestions(
          (data.products || [] as ApiProduct[]).map((p: ApiProduct) => ({
            id: String(p._id), 
            name: p.name,
            image: p.images?.[0] || "/placeholder.png",
          }))
        );
        setSelectedIndex(-1); // Reset selection when new suggestions load
      } catch (err) {
        console.error("Error fetching suggestions:", err);
        setSuggestions([]);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, port]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setSuggestions([]);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault(); // Prevent form submission
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          // Navigate to selected suggestion
          router.push(`/products/${suggestions[selectedIndex].id}`);
          setSuggestions([]);
          setQuery(""); // Clear input
        }
        break;
      case 'Escape':
        setSuggestions([]);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  // Handle suggestion click
  const handleSuggestionClick = (item: Product) => {
    router.push(`/products/${item.id}`);
    setSuggestions([]);
    setQuery(""); // Clear input after selection
  };

  // Block form submission (search button functionality)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Intentionally do nothing - user must select from suggestions
  };

  return (
    <div className={`relative w-full max-w-[260px] ${className}`} ref={containerRef}>
      <form onSubmit={handleSubmit} className="flex items-center border rounded-md">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full pl-3 pr-8 py-1.5 text-sm outline-none rounded-md"
        />
        {/* Search button is now just decorative */}
        <div className="absolute right-1 top-1.5 text-gray-900">
          <Search className="w-4 h-4" />
        </div>
      </form>

      {suggestions.length > 0 && (
        <ul className="absolute z-10 bg-white border rounded mt-1 w-full max-h-48 overflow-y-auto shadow text-sm">
          {suggestions.map((item, index) => (
            <li
              key={item.id}
              className={`flex items-center gap-2 px-3 py-2 cursor-pointer ${
                index === selectedIndex ? 'bg-blue-100' : 'hover:bg-blue-100'
              }`}
              onClick={() => handleSuggestionClick(item)}
            >
              <Image 
                src={item.image} 
                alt={item.name} 
                width={40} 
                height={35} 
                className="rounded object-cover" 
              />
              <span>{item.name}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchBox;