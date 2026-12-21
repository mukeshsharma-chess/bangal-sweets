'use client';

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dateLabel = (value) => value ? new Date(value).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' }) : '—';

export default function OrderDetailsModal({ order, onClose }) {
  if (!order) return null;
  const address = order.deliveryAddress;
  const addressText = address ? [address.addressLine1, address.addressLine2, address.neighborhood, address.locality, address.landmark, address.city, address.state, address.postalCode, address.country].filter(Boolean).join(', ') : '';

  return <div className="customer-auth-backdrop order-details-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="invoice-card order-details-modal" role="dialog" aria-modal="true" aria-labelledby="order-details-title">
      <button className="customer-auth-close" type="button" onClick={onClose} aria-label="Close order details">×</button>
      <header className="invoice-heading"><div><p className="cart-summary-kicker">BHAVANA SWEETS &amp; NAMAKEEN</p><h2 id="order-details-title">Order details</h2></div>{order.paymentStatus === 'PAID' && <button type="button" onClick={() => window.print()}>Print invoice <span>↗</span></button>}</header>
      <div className="invoice-meta"><p><span>Order</span><strong>{order.orderNumber || order.razorpayOrderId || `#${order.id}`}</strong></p><p><span>Order date</span><strong>{dateLabel(order.paidAt || order.createdAt)}</strong></p><p><span>Payment status</span><strong className={`order-status status-${String(order.paymentStatus || '').toLowerCase()}`}>{order.paymentStatus}</strong></p>{order.paymentId && <p><span>Payment reference</span><strong>{order.paymentId}</strong></p>}</div>
      <div className="invoice-customer"><div><span>BILLED TO</span><strong>{order.customerName || order.recipientName}</strong><p>{order.customerPhone || order.phone}</p></div>{address && <div><span>DELIVER TO · {address.label}</span><strong>{address.recipientName}</strong><p>{addressText}</p></div>}</div>
      <div className="invoice-table-wrap"><table className="invoice-table"><thead><tr><th>Product</th><th>Pack</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead><tbody>{(order.items || []).map((item, index) => <tr key={`${item.productSlug}-${item.packingId}-${index}`}><td>{item.productName}</td><td>{item.packingLabel}</td><td>{item.quantity}</td><td>{money(item.unitPrice)}</td><td>{money(item.lineTotal)}</td></tr>)}</tbody></table></div>
      <div className="invoice-breakdown"><p><span>Subtotal</span><b>{money(order.subtotal ?? (Number(order.amount) / 100 - Number(order.deliveryCharge || 0)))}</b></p><p><span>Delivery charge</span><b>{Number(order.deliveryCharge || 0) ? money(order.deliveryCharge) : 'Free'}</b></p><div className="invoice-total"><span>{order.paymentStatus === 'PAID' ? 'Total paid' : 'Order total'}</span><strong>{money(Number(order.amount) / 100)}</strong></div></div>
      {order.paymentStatus === 'PAID' && <p className="invoice-note">Thank you for choosing Bhavana. Please keep this invoice for your records.</p>}
    </section>
  </div>;
}
