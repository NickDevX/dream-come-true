import type { Metadata } from "next";
import { Caveat, Lora, Manrope } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { QueryProvider } from "./query-provider";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
});

const lora = Lora({
  subsets: ["latin", "cyrillic"],
  variable: "--font-lora",
});

const caveat = Caveat({
  subsets: ["latin", "cyrillic"],
  variable: "--font-caveat",
});

export const metadata: Metadata = {
  title: "Dream Come True",
  description:
    "Тут діти й люди старшого віку діляться своїми бажаннями. А ви можете обрати одне з них і зробити комусь подарунок.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="uk"
      className={`h-full scroll-smooth antialiased motion-reduce:scroll-auto ${manrope.variable} ${lora.variable} ${caveat.variable} bg-ivory`}
    >
      <body className="mx-auto flex min-h-full flex-col">
        <QueryProvider>
          <Navbar />
          {children}
          <Footer />
        </QueryProvider>
      </body>
    </html>
  );
}
