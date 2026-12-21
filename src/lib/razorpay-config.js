export function getRazorpayCredentials() {
  return {
    keyId: process.env.RAZORPAY_KEY_ID || process.env.Razorpay_Key_ID,
    keySecret: process.env.RAZORPAY_KEY_SECRET || process.env.Razorpay_Key_Secret,
  };
}

