import { loadLog } from "@/lib/log";
import { Day } from "./Day";

export default function Page() {
  const { days, entries } = loadLog();
  return <Day date={days[0]} days={days} entries={entries} />;
}
