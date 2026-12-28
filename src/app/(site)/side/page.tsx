import { loadLog } from "@/lib/log";
import { Feed } from "../Feed";

export default function Page() {
  return <Feed {...loadLog()} layout="beside" />;
}
