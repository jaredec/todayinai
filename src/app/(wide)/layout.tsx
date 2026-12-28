import type { ReactNode } from "react";
import { Footer } from "../(site)/Footer";
import { Header } from "../(site)/Header";
import s from "./3/grid.module.css";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={s.wide}>
      <Header />
      {children}
      <Footer />
    </div>
  );
}
