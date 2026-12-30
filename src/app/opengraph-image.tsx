import { card, cardSize } from "@/lib/card";
import { findSchool } from "@/lib/schools";
import { text } from "@/lib/text";

export const alt = text.en.question;
export const size = cardSize;
export const contentType = "image/png";

export default function Image() {
  return card([findSchool("stanford")!, findSchool("berkeley")!], text.en.question);
}
