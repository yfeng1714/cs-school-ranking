import { Header } from "@/components/header";
import { Vote } from "@/components/vote";

export default function Home() {
  return (
    <div className="stage">
      <Header path="/" />
      <Vote />
    </div>
  );
}
