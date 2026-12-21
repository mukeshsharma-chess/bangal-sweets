"use client";


// shares/AdminSidebar/index.js

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Gift, CakeSlice, Utensils, MessageSquareQuote, Images, UsersRound, ClipboardList, ChartColumnIncreasing } from "lucide-react";

const Sidebar = () => {
  const [open, setOpen] = useState(true);

  return (
    <div className="flex">
      {/* Sidebar */}
      <div
        className={`${
          open ? "w-64" : "w-16"
        } h-screen bg-[#3f5138] text-[#fffdf8] flex flex-col transition-all duration-300 sticky top-0`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#60764f]">
          <span className={`font-serif font-bold text-lg tracking-wide ${!open && "hidden"}`}>
            Bhavana CMS
          </span>
          <button onClick={() => setOpen(!open)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex-1 mt-4">
          <ul className="space-y-2">
            <li>
              <Link href="/admin/profits" className="flex items-center gap-3 px-4 py-2 hover:bg-[#526b46] rounded-md">
                <ChartColumnIncreasing size={24} className="text-yellow-500" />
                {open && <span>Sales &amp; Profit</span>}
              </Link>
            </li>
            <li>
              <Link href="/admin/orders" className="flex items-center gap-3 px-4 py-2 hover:bg-[#526b46] rounded-md">
                <ClipboardList size={24} className="text-yellow-500" />
                {open && <span>Order History</span>}
              </Link>
            </li>
            <li>
              <Link href="/admin/users" className="flex items-center gap-3 px-4 py-2 hover:bg-[#526b46] rounded-md">
                <UsersRound size={24} className="text-yellow-500" />
                {open && <span>CMS Users</span>}
              </Link>
            </li>
            <li>
              <Link href="/admin/banners" className="flex items-center gap-3 px-4 py-2 hover:bg-[#526b46] rounded-md">
                <Images size={24} className="text-yellow-500" />
                {open && <span>Banners</span>}
              </Link>
            </li>
            <li>
              <Link
                href="/admin/sweets"
                className="flex items-center gap-3 px-4 py-2 hover:bg-[#526b46] rounded-md"
              >
                <CakeSlice size={24} className="text-yellow-500" />
                {open && <span>Sweets Catalog</span>}
              </Link>
            </li>
            <li>
              <Link
                href="/admin/namkeen"
                className="flex items-center gap-3 px-4 py-2 hover:bg-[#526b46] rounded-md"
              >
                <Utensils size={24} className="text-yellow-500" />
                {open && <span>Namkeen Catalog</span>}
              </Link>
            </li>
            <li>
              <Link href="/admin/testimonials" className="flex items-center gap-3 px-4 py-2 hover:bg-[#526b46] rounded-md">
                <MessageSquareQuote size={24} className="text-yellow-500" />
                {open && <span>Customer Reviews</span>}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}

export default Sidebar;
