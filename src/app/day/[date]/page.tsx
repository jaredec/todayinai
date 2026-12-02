import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Day, log } from "@/components/Day";
import { loadDataset } from "@/lib/data";
import { formatDay, toDay } from "@/lib/metrics";

function days() {
  const { daily, tracks } = loadDataset();
  return log(daily, tracks.breakthroughs);
}

export function generateStaticParams() {
  return days().days.map((date) => ({ date }));
}

export async function generateMetadata({ params }: PageProps<"/day/[date]">): Promise<Metadata> {
  const { date } = await params;
  return { title: `${formatDay(toDay(date), { month: "short", day: "numeric", year: "numeric" })} · Today in AI` };
}

export default async function Page({ params }: PageProps<"/day/[date]">) {
  const { date } = await params;
  const { items, days: all } = days();
  if (!all.includes(date)) notFound();
  if (date === all[0]) redirect("/");
  return <Day date={date} items={items} days={all} />;
}
