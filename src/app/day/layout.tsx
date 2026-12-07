import { Pages } from "@/components/Pages";

/** Each day's own page in the first design, kept for the morning X post's screenshot. */
export default function Layout({ children }: LayoutProps<"/day">) {
  return <Pages>{children}</Pages>;
}
