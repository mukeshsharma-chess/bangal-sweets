import twilio from "twilio";

let client;

function whatsappAddress(value) {
  const address = String(value || "").trim();
  if (!address) return "";
  return address.startsWith("whatsapp:") ? address : `whatsapp:${address}`;
}

export async function sendOrderConfirmationWhatsApp(order) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = whatsappAddress(process.env.TWILIO_WHATSAPP_FROM);
  const to = whatsappAddress(order.customerPhone);
  if (!accountSid || !authToken || !from || !to) return null;

  client ||= twilio(accountSid, authToken);
  const orderNumber = order.razorpayOrderId || String(order.id);
  const total = `₹${(Number(order.amount || 0) / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
  const itemSummary = (order.items || []).map((item) => `${item.quantity} x ${item.productName} (${item.packingLabel})`).join(", ").slice(0, 700);
  const contentSid = process.env.TWILIO_WHATSAPP_CONTENT_SID;
  const messageOptions = {
    from,
    to,
    ...(contentSid
      ? { contentSid, contentVariables: JSON.stringify({ "1": order.customerName || "there", "2": orderNumber, "3": total, "4": itemSummary }) }
      : { body: `Hi ${order.customerName || "there"}, your Bhavana Sweets order ${orderNumber} is confirmed. Total paid: ${total}. Items: ${itemSummary}. Thank you for ordering with us.` }),
  };
  return client.messages.create(messageOptions);
}
