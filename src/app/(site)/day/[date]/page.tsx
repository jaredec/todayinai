import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { loadLog } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { Day } from "../../Day";

export const instant = false;

export function generateStaticParams() {
  return loadLog().days.map((date) => ({ date }));
}

export async function generateMetadata({ params }: PageProps<"/day/[date]">): Promise<Metadata> {
  const { date } = await params;
  return { title: `${formatDay(toDay(date), { month: "short", day: "numeric", year: "numeric" })} · Today in AI` };
}

export default async function Page({ params }: PageProps<"/day/[date]">) {
  const { date } = await params;
  const { days, entries } = loadLog();
  if (!days.includes(date)) redirect("/");
  return <Day date={date} days={days} entries={entries} />;
}
