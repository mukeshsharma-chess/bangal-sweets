import jwt from "jsonwebtoken";

export function getStorefrontUser(request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token || !process.env.JWT_SECRET) return null;
  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    if (!user?.id || !user?.phone) return null;
    return user;
  } catch {
    return null;
  }
}

export function normalizeIndianPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  if (String(value || "").trim().startsWith("+") && digits.length >= 10 && digits.length <= 15) return `+${digits}`;
  return null;
}
