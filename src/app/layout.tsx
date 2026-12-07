import type { Metadata, Viewport } from "next";
import { Source_Serif_4 } from "next/font/google";
import "./globals.css";

const serif = Source_Serif_4({ subsets: ["latin"], axes: ["opsz"], variable: "--serif" });

const title = "Today in AI";
const description = "AI news, results and rankings, updated every day.";

export const metadata: Metadata = {
  metadataBase: new URL("https://todayinai.org"),
  title,
  description,
  openGraph: { title, description },
  twitter: { card: "summary_large_image", title, description },
  formatDetection: { telephone: false, date: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#faf9f6",
  colorScheme: "only light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={serif.variable}>
      <body>{children}</body>
    </html>
  );
}
