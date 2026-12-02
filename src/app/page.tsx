import { Day, log } from "@/components/Day";
import { loadDataset } from "@/lib/data";

export default function Page() {
  const { daily, tracks } = loadDataset();
  const { items, days } = log(daily, tracks.breakthroughs);
  return <Day date={days[0]} items={items} days={days} />;
}
