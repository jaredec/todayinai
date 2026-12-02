import { Log, log } from "@/components/Log";
import { loadDataset } from "@/lib/data";

export default function Page() {
  const { daily, tracks } = loadDataset();
  const { items, days } = log(daily, tracks.breakthroughs);
  return <Log view="week" items={items} days={days} />;
}
