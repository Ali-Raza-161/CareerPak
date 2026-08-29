import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/layout/Providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

const site = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: "CareerPak — Pakistan’s Job Portal",
    template: "%s · CareerPak",
  },
  description:
    "Find government, banking, IT, and internship jobs across Pakistan. Apply in one click with CareerPak.",
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: site,
    siteName: "CareerPak",
    title: "CareerPak — Pakistan’s Job Portal",
    description:
      "Find government, banking, IT, and internship jobs across Karachi, Lahore, Islamabad, and more.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CareerPak — Pakistan’s Job Portal",
    description: "Find and apply to jobs across Pakistan.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${plusJakarta.variable} h-full`} suppressHydrationWarning data-scroll-behavior="smooth">
      <body className="min-h-full flex flex-col bg-background text-foreground antialiased">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
