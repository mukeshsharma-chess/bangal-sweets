import "@/bhavana/styles.css";
import { StoreProvider } from "@/bhavana/app/store/StoreProvider";

export const metadata = {
  title: "Bhavana Sweets & Namakeen | Nerul, Navi Mumbai",
  description: "Discover sweets, namkeen and treats for every occasion at Bhavana Sweets & Namakeen in Sector 20, Nerul.",
  icons: { icon: "/bhavana-favicon.ico" },
};

export default function StorefrontLayout({ children }) {
  return (
    <StoreProvider>
      <div className="bhavana-site">{children}</div>
    </StoreProvider>
  );
}
