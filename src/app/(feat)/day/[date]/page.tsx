import type { Metadata, Viewport } from "next";
import { FEATS, QUIET, TODAY, isDay } from "@/lib/feats";
import { Stream, emptyLine } from "../../Stream";

export const instant = false;

const featFor = (date: string) => (isDay(date) && date <= TODAY && FEATS.find((f) => f.day <= date)) || FEATS[0];

export function generateStaticParams() {
  return [...FEATS.map((f) => f.day), ...QUIET].map((date) => ({ date }));
}

export async function generateMetadata({ params }: PageProps<"/day/[date]">): Promise<Metadata> {
  return { title: `${featFor((await params).date).headline} · Today in AI` };
}

export async function generateViewport({ params }: PageProps<"/day/[date]">): Promise<Viewport> {
  return { themeColor: featFor((await params).date).color.bg };
}

export default async function Page({ params }: PageProps<"/day/[date]">) {
  const { date } = await params;
  const feat = featFor(date);
  return <Stream from={feat.day} note={feat.day === date ? undefined : emptyLine(date, feat)} />;
}
