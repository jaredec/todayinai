import { dayEntries, highlights, loadLog } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { Feed, type DayGroup } from "./Feed";

export default function Page() {
  const { days, entries } = loadLog();
  const groups: DayGroup[] = days.map((date) => {
    const all = dayEntries(entries, date);
    const topItems = highlights(entries, date);
    const picked = new Set(topItems.map((e) => e.title));
    const rest = all.filter((e) => !picked.has(e.title));
    const d = toDay(date);
    return {
      date,
      label: formatDay(d, { weekday: "long", month: "long", day: "numeric" }),
      shortLabel: formatDay(d, { month: "short", day: "numeric" }),
      monthDay: formatDay(d, { month: "long", day: "numeric" }),
      highlights: topItems,
      rest,
      total: all.length,
    };
  });

  return <Feed days={days} groups={groups} />;
}
