import ThankYouPage from '@/bhavana/app/components/ThankYouPage';

export const metadata = { title: 'Thank You | Bhavana Sweets & Namakeen' };

export default async function ThankYouRoute({ params }) {
  const { orderId } = await params;
  return <ThankYouPage orderId={orderId} />;
}
