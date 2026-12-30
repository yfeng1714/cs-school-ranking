import type { School } from "@/lib/schools";

const WIDTH = 300;
const MID = 65;
const TEXT_START = 34;
const LETTER_WIDTH = 0.64;

/** 学校三角旗：校色加缩写，字随旗面收窄。故意不用校徽，原因见 README。 */
export function Pennant({ school }: { school: School }) {
  const letters = [...school.short];
  const start = 1 - TEXT_START / WIDTH;
  const shrink = (0.27 / start) ** (1 / letters.length);
  const full = Math.min(104, (WIDTH / LETTER_WIDTH) * (1 - shrink));

  let room = start;
  let baseline = 0;
  const glyphs = letters.map((letter) => {
    const size = full * room;
    const drop = size * 0.35;
    const glyph = { dy: drop - baseline, letter, size };
    baseline = drop;
    room *= 1 - (LETTER_WIDTH * full) / WIDTH;
    return glyph;
  });

  return (
    <svg aria-hidden="true" className="pennant" viewBox={`0 0 ${WIDTH} 130`}>
      <path d={`M0 2 L${WIDTH - 2} ${MID} L0 128 Z`} fill={school.bg} stroke={school.fg} strokeOpacity="0.4" />
      <path d="M0 2 L14 5 V125 L0 128 Z" fill={school.fg} />
      <text className="pennant__text" fill={school.fg} x={TEXT_START - 8} y={MID}>
        {glyphs.map(({ dy, letter, size }, index) => (
          <tspan dy={dy.toFixed(2)} fontSize={size.toFixed(1)} key={index}>
            {letter}
          </tspan>
        ))}
      </text>
    </svg>
  );
}
