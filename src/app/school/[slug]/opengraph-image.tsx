import { notFound } from "next/navigation";

import { card, cardSize } from "@/lib/card";
import { findSchool, schools } from "@/lib/schools";

export const alt = "School card";
export const size = cardSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const school = findSchool((await params).slug);
  if (!school) notFound();
  // 图会被长期缓存，所以不写名次。
  return card([school], `CS head to head against ${schools.length - 1} other schools`);
}
