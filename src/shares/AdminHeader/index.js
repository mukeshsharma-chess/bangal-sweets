"use client";

import Link from "next/link";


export default function Header({setOpen, open, user, token, handleLogout}) {


  return (
    <header className="bg-[#fffdf8] text-[#3c3025] shadow-sm sticky top-0 z-50 border-b border-[#eee5d8]">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo + Org Name */}
        <div className="flex items-center space-x-2">
          <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full border border-[#e5b13f] bg-[#f6f0e5] font-serif text-2xl font-bold text-[#a5281d]">B</span>
          <span className="font-serif text-lg font-semibold leading-tight text-[#3c3025]">Bhavana<small className="block font-sans text-[10px] font-medium tracking-[0.12em] text-[#82776b]">SWEETS &amp; NAMAKEEN · CMS</small></span>
        </div>

        {/* Login or User Dropdown */}
        {!token ? (
          <Link
            href="/admin/login"
            className="bg-[#a5281d] text-white px-4 py-2 rounded-lg shadow-sm hover:bg-[#842016] transition"
          >
            Login
          </Link>
        ) : (
          <div className="relative">
            {/* Username Button */}
            <button
              onClick={() => setOpen((prev) => !prev)}
              className="flex items-center gap-2 bg-[#a5281d] text-white px-4 py-2 rounded-lg shadow-sm hover:bg-[#842016] transition cursor-pointer"
            >
              <span>{user?.name || "User"}</span>
              <svg
                className={`w-4 h-4 transform transition-transform ${
                  open ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown Menu */}
            {open && (
              <div className="absolute right-0 mt-1 w-32 overflow-hidden bg-[#fffdf8] text-[#3c3025] border border-[#eee5d8] rounded-lg shadow-lg">
                <button
                  onClick={handleLogout}
                  className="text-left px-4 py-2 text-[#3c3025] cursor-pointer hover:bg-[#f6f0e5] w-full"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
