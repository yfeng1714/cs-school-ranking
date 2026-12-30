import { ImageResponse } from "next/og";

import type { School } from "./schools";

export const cardSize = { width: 1200, height: 630 };

/** 链接发到 X 等地方时显示的图，跟投票页一样铺校色分屏。 */
export function card(schools: School[], line: string) {
  return new ImageResponse(
    <div style={{ background: "#fff", display: "flex", flexDirection: "column", height: "100%", width: "100%" }}>
      <div style={{ display: "flex", flex: 1, gap: 6 }}>
        {schools.map((school) => (
          <div
            key={school.slug}
            style={{
              alignItems: "flex-end",
              background: school.bg,
              color: school.fg,
              display: "flex",
              flex: 1,
              fontSize: schools.length > 1 ? 116 : 150,
              letterSpacing: "-0.03em",
              lineHeight: 1,
              padding: 48,
            }}
          >
            {school.short}
          </div>
        ))}
      </div>
      <div style={{ color: "#101214", display: "flex", fontSize: 46, padding: "36px 48px" }}>{line}</div>
    </div>,
    cardSize,
  );
}
