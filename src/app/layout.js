import "./globals.css";

export const metadata = {
  title: "Bangal Sweets & Namakeen | Nerul, Navi Mumbai",
  description: "Discover sweets, namkeen and treats for every occasion at Bangal Sweets & Namakeen in Sector 20, Nerul.",
  icons: { icon: "/bangal-mark.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
