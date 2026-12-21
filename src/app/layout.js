import "./globals.css";

export const metadata = {
  title: "Bhavana Sweets & Namakeen | Nerul, Navi Mumbai",
  description: "Discover sweets, namkeen and treats for every occasion at Bhavana Sweets & Namakeen in Sector 20, Nerul.",
  icons: { icon: "/bhavana-favicon.ico" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
