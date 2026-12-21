//src/shares/AuthGuard/index.js

"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loadState } from "../../../utils/localstorage";

export default function AuthGuard({ children, token }) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = loadState("token");
    const publicAdminPages = [
      "/admin/login",
      "/admin/registration",
      "/admin/forgot-password",
      "/admin/update-password",
    ];
    if (!token && !publicAdminPages.includes(pathname)) {
      router.push("/admin/login");
    }
    setLoading(false);
  }, [router, pathname, token]);

  if (loading) {
    return (
      <div className="">
        Checking authentication...
      </div>
    );
  }

  return children;
}
