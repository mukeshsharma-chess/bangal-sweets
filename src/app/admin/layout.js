"use client";

import { Geist, Geist_Mono } from "next/font/google";
import ReduxProvider from "../../redux";
import "react-datepicker/dist/react-datepicker.css";
import "../globals.css";
import "./globals.css";
import Header from "@/shares/AdminHeader";
import Sidebar from "@/shares/AdminSidebar";
import AuthGuard from "@/shares/AuthGuard";
import { loadState } from "../../../utils/localstorage";
import { useEffect, useState } from "react";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

function AdminLayoutContent({ children }) {
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState(loadState("token"));
  const [user, setUser] = useState(loadState("user"));

  useEffect(() => {
    const syncAuthState = () => {
      setToken(loadState("token") || null);
      setUser(loadState("user") || null);
    };
    syncAuthState();
    window.addEventListener("authChange", syncAuthState);
    window.addEventListener("storage", syncAuthState);
    return () => {
      window.removeEventListener("authChange", syncAuthState);
      window.removeEventListener("storage", syncAuthState);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    setOpen(false);
    window.dispatchEvent(new Event("authChange"));
  };

  return (
    <AuthGuard token={token}>
      <Header handleLogout={handleLogout} open={open} setOpen={setOpen} user={user} token={token} />
      <div className="flex">
        {token && <Sidebar />}
        <>{children}</>
      </div>
    </AuthGuard>
  );
}

export default function AdminLayout({ children }) {
  return (
    <div className={`${geistSans.variable} ${geistMono.variable} antialiased admin-theme`}>
      <ReduxProvider>
        <AdminLayoutContent>{children}</AdminLayoutContent>
      </ReduxProvider>
    </div>
  );
}
