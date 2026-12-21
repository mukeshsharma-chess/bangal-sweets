"use client";
import { useState } from "react";
import Link from "next/link";
import { fetchWithWait } from "../../../../helper/method";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { validateFields } from "../../../../helper/validateFields";
import { userRegistrationAction } from "@/redux/actions/userLoginActions";
import { Eye, EyeOff } from "lucide-react";

const Registration = () => {


  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", role: "admin", bootstrapSecret: "" });
  const [errors, setErrors] = useState({}); 
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();
  const dispatch = useDispatch();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {

  e.preventDefault();

  const { isValid, errors: validationErrors } = validateFields([form], [
      "name",
      "email",
      "password",
      "phone",
    ]);

    setErrors(validationErrors[0]);
    if (!isValid) return;

     fetchWithWait({ dispatch, action: userRegistrationAction(form) }).then((res) => {
      if (res.status === 200) {
        alert(res.message)
        router.push('/admin/login')
      } else {
        const message = res.message || res.error || "Could not create the CMS account.";
        setErrors((current) => ({ ...current, submit: message }));
      }
    }).catch((e) => {
      console.log(`error`, e)
    })
  };

  const fieldClass = (field) => `mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#a5281d] focus:ring-2 focus:ring-[#a5281d]/15 ${errors[field] ? "border-red-500" : "border-[#e8dfd1]"}`;

  return (
    <main className="flex min-h-[calc(100vh-64px)] w-full items-center justify-center px-4 py-5 sm:px-8 sm:py-7">
      <div className="w-full max-w-xl rounded-2xl border border-[#e8dfd1] bg-white p-5 shadow-lg sm:p-7">
        <h2 className="mb-1 text-center text-2xl font-bold text-[#3c3025] sm:text-3xl">Create your account</h2>
        <p className="mb-5 text-center text-sm text-[#82776b]">Register to access the Bhavana CMS.</p>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <label className="block text-sm font-semibold text-[#625647]">
            Full name
            <input type="text" name="name" onChange={handleChange} placeholder="Enter your full name" className={fieldClass("name")} autoComplete="name" required />
            {errors.name && <span className="mt-1 block text-sm text-red-600">Name is required</span>}
          </label>
          <label className="block text-sm font-semibold text-[#625647]">
            Email
            <input type="email" name="email" onChange={handleChange} placeholder="Enter your email" className={fieldClass("email")} autoComplete="email" required />
            {errors.email && <span className="mt-1 block text-sm text-red-600">Email is required</span>}
          </label>
          <label className="block text-sm font-semibold text-[#625647]">
            Password
            <div className="relative">
              <input type={showPassword ? "text" : "password"} name="password" onChange={handleChange} placeholder="Create a password" className={`${fieldClass("password")} pr-12`} autoComplete="new-password" required />
              <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 mt-1.5 inline-flex w-11 items-center justify-center rounded-r-lg text-gray-600 hover:text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700">
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
            {errors.password && <span className="mt-1 block text-sm text-red-600">Password is required</span>}
          </label>
          <label className="block text-sm font-semibold text-[#625647]">
            Phone number
            <input type="tel" name="phone" onChange={handleChange} placeholder="Enter your phone number" className={fieldClass("phone")} autoComplete="tel" required />
            {errors.phone && <span className="mt-1 block text-sm text-red-600">Phone is required</span>}
          </label>
          <label className="block text-sm font-semibold text-[#625647]">
            CMS role
            <select name="role" value={form.role} onChange={handleChange} className={fieldClass("role")}>
              <option value="admin">Admin</option>
              <option value="superadmin">Superadmin</option>
            </select>
          </label>
          {form.role === "superadmin" && <label className="block text-sm font-semibold text-[#625647]">
            Bootstrap secret
            <input type="password" name="bootstrapSecret" onChange={handleChange} placeholder="Enter the one-time setup secret" className={fieldClass("bootstrapSecret")} autoComplete="one-time-code" required />
            <span className="mt-1 block text-xs font-normal text-[#82776b]">Required only when setting up the first superadmin. Configure it as ADMIN_BOOTSTRAP_SECRET in the root .env file.</span>
          </label>}
          {errors.submit && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">{errors.submit}</p>}
          <button type="submit" className="w-full rounded-lg bg-[#a5281d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#842016]">Register</button>
          <p className="text-center text-sm text-gray-600">Already have an account? <Link href="/admin/login" className="font-semibold text-[#a5281d] hover:underline">Login</Link></p>
        </form>
      </div>
    </main>
  );
}

export default Registration;
