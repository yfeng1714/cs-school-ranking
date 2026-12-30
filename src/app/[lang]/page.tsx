import { Header } from "@/components/header";
import { Vote } from "@/components/vote";
import { text, toLang } from "@/lib/text";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = toLang((await params).lang);
  return (
    <div className="stage">
      <Header lang={lang} path="" />
      <h1 className="question">{text[lang].question}</h1>
      <Vote lang={lang} />
    </div>
  );
}
