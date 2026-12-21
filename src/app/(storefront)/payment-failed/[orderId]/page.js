import PaymentFailedPage from '@/bhavana/app/components/PaymentFailedPage';

export const metadata = { title: 'Payment Not Completed | Bhavana Sweets & Namakeen' };

export default async function PaymentFailedRoute({ params }) {
  const { orderId } = await params;
  return <PaymentFailedPage orderId={orderId} />;
}
