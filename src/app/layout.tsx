import type { Metadata, Viewport } from "next";
import "./globals.css";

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
  themeColor: "#f2f2f2",
  colorScheme: "only light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
