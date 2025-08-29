'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';

// Define types for order items and orders
type OrderItem = {
  image: string;
  name: string;
  quantity: number;
  total: number;
};
type ApiOrder = {
  _id: string;
  orderDate: string;
  products: OrderItem[];
  deliveryCost: number;
  total: number;
  pending?: boolean;
};
type Order = {
  orderId: string;
  orderDate: string;
  products: OrderItem[];
  deliveryCost: number;
  total: number;
  status: 'pending' | 'delivered' | 'canceled';
};

// Skeleton loading component for better UX while data loads
const OrderSkeleton = () => {
  return (
    <div className="max-w-5xl mx-auto p-4 space-y-8">
      {/* Title skeleton */}
      <div className="h-8 w-48 bg-gray-200 rounded mb-6 mx-auto animate-pulse"></div>
      
      {/* Repeat skeleton for 3 order placeholders */}
      {[...Array(3)].map((_, index) => (
        <div key={index} className="bg-white border border-gray-200 shadow-sm rounded-md p-4 space-y-4 animate-pulse">
          {/* Order Header Skeleton */}
          <div className="flex items-center justify-between">
            <div>
              <div className="h-4 w-32 bg-gray-200 rounded"></div>
              <div className="h-3 w-48 bg-gray-200 rounded mt-2"></div>
            </div>
            <div className="h-6 w-24 bg-gray-200 rounded-full"></div>
          </div>

          {/* Order Items Skeleton - 2 items per order */}
          {[...Array(2)].map((_, idx) => (
            <div key={idx} className="flex items-center gap-4 border-b pb-2">
              <div className="w-16 h-16 bg-gray-200 rounded-md"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 bg-gray-200 rounded"></div>
                <div className="h-3 w-1/4 bg-gray-200 rounded"></div>
              </div>
              <div className="h-5 w-16 bg-gray-200 rounded"></div>
            </div>
          ))}

          {/* Footer Skeleton for delivery cost and total */}
          <div className="text-right">
            <div className="h-4 w-32 bg-gray-200 rounded inline-block"></div>
          </div>
          <div className="text-right">
            <div className="h-5 w-24 bg-gray-200 rounded inline-block"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Main orders page component
const OrdersPage = () => {
  // State for storing orders and loading status
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const port  = process.env.NEXT_PUBLIC_API_BASE_URL;

  // Fetch orders from API on component mount
  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch(`${port}/api/order`);
        if (!res.ok) throw new Error('Failed to fetch orders');
        const data = await res.json();

        // Handle case where orders array is not present in response
        if (!Array.isArray(data.orders)) {
          setOrders([]);
          return;
        }

        // Normalize API data to match frontend types
        const normalizedOrders: Order[] = data.orders.map((order: ApiOrder) => {
          let status: 'pending' | 'delivered' | 'canceled' = 'canceled';
          if (order.products && order.products.length > 0) {
            status = order.pending === false ? 'delivered' : 'pending';
          }

          return {
            orderId: order._id,
            orderDate: order.orderDate,
            products: order.products || [],
            deliveryCost: order.deliveryCost || 0,
            total: order.total || 0,
            status,
          };
        });

        // Sort orders by date (newest first)
        const sortedOrders = normalizedOrders.sort(
          (a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
        );

        setOrders(sortedOrders);
      } catch (err) {
        console.error(err);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, [ port]);

  // Show loading skeleton while data is being fetched
  if (loading) {
    return <OrderSkeleton />;
  }

  // Show message if no orders found
  if (orders.length === 0) {
    return <p className="text-center py-10">No orders found.</p>;
  }

  // Main render of orders list
  return (
    <div className="max-w-5xl mx-auto p-4 space-y-8">
      <h1 className="text-2xl font-bold mb-4 text-center">My Orders</h1>

      {/* Map through and display each order */}
      {orders.map((order) => (
        <section
          key={order.orderId}
          className="bg-white border border-gray-200 shadow-sm rounded-md p-4 space-y-4"
        >
          {/* Order Header with date and status */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                {new Date(order.orderDate).toLocaleString('en-US', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                })}
              </p>
            </div>

            {/* Status badge with color coding */}
            <span
              className={`px-3 py-1 text-sm rounded-full font-semibold ${
                order.status === 'delivered'
                  ? 'bg-green-100 text-green-700'
                  : order.status === 'pending'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {order.status === 'delivered'
                ? 'Delivered'
                : order.status === 'pending'
                ? 'Pending'
                : 'Canceled'}
            </span>
          </div>

          {/* List of products in the order */}
          {order.products.map((item, idx) => (
            <div key={idx} className="flex items-center gap-4 border-b pb-2">
              <Image
                src={item.image}
                alt={item.name}
                width={64}
                height={64}
                className="rounded-md object-cover"
              />
              <div className="flex-1">
                <h3 className="font-semibold">{item.name}</h3>
                <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
              </div>
              <p className="font-semibold text-orange-500">
                ${item.total.toFixed(2)}
              </p>
            </div>
          ))}

          {/* Order footer with costs */}
          <div className="text-right text-sm text-gray-700">
            Delivery Cost: ${order.deliveryCost.toFixed(2)}
          </div>
          <div className="text-right font-bold text-green-600">
            Total: ${order.total.toFixed(2)}
          </div>
        </section>
      ))}
    </div>
  );
};

export default OrdersPage;