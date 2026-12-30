import { Vote } from "@/components/vote";

export default function Home() {
  return (
    <>
      <h1 className="question">
        <span>两份 CS 本科 offer，</span>
        <span>你去哪所？</span>
      </h1>
      <Vote />
    </>
  );
}
