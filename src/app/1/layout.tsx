import { Schibsted_Grotesk } from "next/font/google";
import s from "./one.module.css";

const face = Schibsted_Grotesk({ subsets: ["latin"], display: "swap" });

export default function Layout({ children }: LayoutProps<"/1">) {
  return <div className={`${face.className} ${s.root}`}>{children}</div>;
}
