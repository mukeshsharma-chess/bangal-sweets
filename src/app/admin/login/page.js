//src/app/admin/login/page.js

"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { fetchWithWait } from "../../../../helper/method";
import { adminLoginAction } from "@/redux/actions/userLoginActions";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";

const LoginForm = () => {


  const [form, setForm] = useState({ email: "", password: "" });
  const [reserr, setReserr] = useState(null)
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const dispatch = useDispatch();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    fetchWithWait({ dispatch, action: adminLoginAction(form) }).then((res) => {

      if (res.status === 200) {
        window.dispatchEvent(new Event("authChange"));
        router.push('/admin/sweets')
      } else {
        alert(res.message)
        setReserr(res.message)
      } 
    }).catch((e) => {
      console.log(`error`, e)
    })
  };


  return (
    <main className="flex min-h-[calc(100vh-64px)] w-full items-center justify-center px-4 py-10 sm:px-8">
    <div className="w-full max-w-xl rounded-2xl border border-[#e8dfd1] bg-white p-7 shadow-lg sm:p-10 lg:p-12">
      <h2 className="mb-2 text-center text-3xl font-bold text-[#3c3025] sm:text-4xl">Login</h2>
      <p className="mb-8 text-center text-sm text-[#82776b] sm:text-base">Sign in to manage your Bhavana storefront.</p>
      <form className="space-y-6">
        <label className="block text-sm font-semibold text-[#625647]">
          Email
          <input type="email" name="email" onChange={handleChange} placeholder="Enter your email" className="mt-2 w-full rounded-lg border border-[#e8dfd1] bg-white px-4 py-3.5 text-base outline-none transition focus:border-[#a5281d] focus:ring-2 focus:ring-[#a5281d]/15" autoComplete="username" required />
        </label>
        <label className="block text-sm font-semibold text-[#625647]">
          Password
        <div className="relative">
          <input type={showPassword ? "text" : "password"} name="password" onChange={handleChange} placeholder="Enter your password" className="mt-2 w-full rounded-lg border border-[#e8dfd1] bg-white px-4 py-3.5 pr-12 text-base outline-none transition focus:border-[#a5281d] focus:ring-2 focus:ring-[#a5281d]/15" autoComplete="current-password" required />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-md text-gray-600 hover:text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
        </label>
         {reserr && (
            <p className="text-red-600 text-sm mt-1">{reserr}</p>
          )}
        <button type="button" onClick={(e) => handleSubmit(e)} className="mt-2 w-full rounded-lg bg-[#a5281d] px-5 py-4 text-base font-semibold text-white transition hover:bg-[#842016]">Login</button>
        <p className="pt-2 text-center text-sm text-gray-600 sm:text-base">
          Don&apos;t have an account?{" "}
          <Link href="/admin/registration" className="font-medium text-green-700 hover:underline">
            Register
          </Link>
        </p>
      </form>
    </div>
    </main>
  );
}

export default LoginForm;
