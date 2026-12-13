import type { ReactNode } from "react";
import { Disclaimer } from "./Disclaimer";
import { Footer } from "./Footer";
import { Header } from "./Header";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
      <Disclaimer />
    </>
  );
}
