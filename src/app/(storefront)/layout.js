import "@/bhavana/styles.css";
import { StoreProvider } from "@/bhavana/app/store/StoreProvider";

export const metadata = {
  title: "Bangal Sweets & Namakeen | Nerul, Navi Mumbai",
  description: "Discover sweets, namkeen and treats for every occasion at Bangal Sweets & Namakeen in Sector 20, Nerul.",
  icons: { icon: "/bangal-mark.svg" },
};

export default function StorefrontLayout({ children }) {
  return (
    <StoreProvider>
      <div className="bhavana-site">{children}</div>
    </StoreProvider>
  );
}
