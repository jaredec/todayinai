import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { FEATS, QUIET } from "@/lib/feats";
import { Stream } from "../../Stream";

export const instant = false;

const featFor = (date: string) => FEATS.find((f) => f.day <= date);

export function generateStaticParams() {
  return [...FEATS.map((f) => f.day), ...QUIET].map((date) => ({ date }));
}

export async function generateMetadata({ params }: PageProps<"/1/day/[date]">): Promise<Metadata> {
  const feat = featFor((await params).date);
  return { title: feat ? `${feat.headline} · Today in AI` : "Today in AI" };
}

export async function generateViewport({ params }: PageProps<"/1/day/[date]">): Promise<Viewport> {
  return { themeColor: featFor((await params).date)?.color.bg };
}

export default async function Page({ params }: PageProps<"/1/day/[date]">) {
  const { date } = await params;
  if (!FEATS.some((f) => f.day === date) && !QUIET.includes(date)) notFound();
  return <Stream date={date} />;
}
