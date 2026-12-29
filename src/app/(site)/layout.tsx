import type { ReactNode } from "react";
import { topPictures } from "@/lib/pictures";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { ReadyPictures } from "./ReadyPictures";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
      <ReadyPictures srcs={topPictures(8)} />
    </>
  );
}
