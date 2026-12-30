import { Bricolage_Grotesque } from "next/font/google";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`${bricolage.variable} flex flex-1 flex-col`}>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
