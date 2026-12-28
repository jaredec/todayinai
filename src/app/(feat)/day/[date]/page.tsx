import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { FEATS, QUIET, TODAY } from "@/lib/feats";
import { Stream } from "../../Stream";

export const instant = false;

const isDay = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(`${date}T12:00:00Z`).toJSON()?.startsWith(date);
const featFor = (date: string) => FEATS.find((f) => f.day <= date);

export function generateStaticParams() {
  return [...FEATS.map((f) => f.day), ...QUIET].map((date) => ({ date }));
}

export async function generateMetadata({ params }: PageProps<"/day/[date]">): Promise<Metadata> {
  const feat = featFor((await params).date);
  return { title: feat ? `${feat.headline} · Today in AI` : "Today in AI" };
}

export async function generateViewport({ params }: PageProps<"/day/[date]">): Promise<Viewport> {
  return { themeColor: featFor((await params).date)?.color.bg };
}

export default async function Page({ params }: PageProps<"/day/[date]">) {
  const { date } = await params;
  if (!isDay(date) || date > TODAY || !featFor(date)) redirect("/");
  return <Stream date={date} />;
}
