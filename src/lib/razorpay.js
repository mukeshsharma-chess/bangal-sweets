import Razorpay from "razorpay";
import { getRazorpayCredentials } from "@/lib/razorpay-config";

const { keyId, keySecret } = getRazorpayCredentials();
if (!keyId || !keySecret) throw new Error("Razorpay API credentials are not configured");
export const razorpay = new Razorpay({
  key_id: keyId,
  key_secret: keySecret,
});
