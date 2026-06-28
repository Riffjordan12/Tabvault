import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type Chord = {
  name: string;
  positions: number[];
  fingers?: number[];
  baseFret?: number;
};

const CHORDS: Chord[] = [
  { name: "C", positions: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
  { name: "A", positions: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0] },
  { name: "G", positions: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
  { name: "E", positions: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] },
  { name: "D", positions: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] },

  { name: "Am", positions: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
  { name: "Em", positions: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
  { name: "Dm", positions: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1] },

  { name: "C7", positions: [-1, 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0] },
  { name: "A7", positions: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0] },
  { name: "G7", positions: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] },
  { name: "E7", positions: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0] },
  { name: "D7", positions: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3] },
  { name: "B7", positions: [-1, 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4] },

  { name: "F", positions: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], baseFret: 1 },
  { name: "Bm", positions: [-1, 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1] },
  { name: "B", positions: [-1, 2, 4, 4, 4, 2], fingers: [0, 1, 2, 3, 4, 1] },
  { name: "F#m", positions: [2, 4, 4, 2, 2, 2], fingers: [1, 3, 4, 1, 1, 1] },
  { name: "Cmaj7", positions: [-1, 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0] },
  { name: "Am7", positions: [-1, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0] },
  { name: "Dm7", positions: [-1, -1, 0, 2, 1, 1], fingers: [0, 0, 0, 2, 1, 1] },
  { name: "Em7", positions: [0, 2, 0, 0, 0, 0], fingers: [0, 2, 0, 0, 0, 0] },
  { name: "Gmaj7", positions: [3, 2, 0, 0, 0, 2], fingers: [3, 2, 0, 0, 0, 1] },
  { name: "Asus2", positions: [-1, 0, 2, 2, 0, 0], fingers: [0, 0, 1, 2, 0, 0] },
  { name: "Dsus4", positions: [-1, -1, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 3, 4] },
];

const NUM_STRINGS = 6;
const NUM_FRETS = 5;

function ChordDiagram({ chord }: { chord: Chord }) {
  const baseFret = chord.baseFret && chord.baseFret > 1 ? chord.baseFret : 1;
  const showNut = baseFret === 1;

  const leftPad = 16;
  const rightPad = 16;
  const topPad = 26;
  const bottomPad = 18;
  const stringGap = 16;
  const fretGap = 20;

  const gridWidth = (NUM_STRINGS - 1) * stringGap;
  const gridHeight = NUM_FRETS * fretGap;
  const width = leftPad + gridWidth + rightPad;
  const height = topPad + gridHeight + bottomPad;

  const stringX = (i: number) => leftPad + i * stringGap;
  const fretY = (k: number) => topPad + k * fretGap;

  const dotRadius = 6;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      className="text-foreground"
      role="img"
      aria-label={`${chord.name} chord diagram`}
      data-testid={`diagram-${chord.name}`}
    >
      {/* String lines (vertical) */}
      {Array.from({ length: NUM_STRINGS }).map((_, i) => (
        <line
          key={`s-${i}`}
          x1={stringX(i)}
          y1={fretY(0)}
          x2={stringX(i)}
          y2={fretY(NUM_FRETS)}
          stroke="currentColor"
          strokeWidth={1}
          opacity={0.7}
        />
      ))}

      {/* Fret lines (horizontal) */}
      {Array.from({ length: NUM_FRETS + 1 }).map((_, k) => (
        <line
          key={`f-${k}`}
          x1={stringX(0)}
          y1={fretY(k)}
          x2={stringX(NUM_STRINGS - 1)}
          y2={fretY(k)}
          stroke="currentColor"
          strokeWidth={showNut && k === 0 ? 4 : 1}
          opacity={0.7}
        />
      ))}

      {/* Base fret label */}
      {!showNut && (
        <text
          x={stringX(0) - 8}
          y={fretY(0) + fretGap / 2}
          textAnchor="end"
          dominantBaseline="middle"
          fontSize={10}
          fill="currentColor"
        >
          {baseFret}fr
        </text>
      )}

      {/* Open / muted markers */}
      {chord.positions.map((p, i) => {
        if (p > 0) return null;
        return (
          <text
            key={`m-${i}`}
            x={stringX(i)}
            y={topPad - 10}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={11}
            fill="currentColor"
            opacity={p === -1 ? 0.6 : 1}
          >
            {p === -1 ? "×" : "○"}
          </text>
        );
      })}

      {/* Finger dots */}
      {chord.positions.map((p, i) => {
        if (p <= 0) return null;
        const rel = p - (baseFret - 1);
        if (rel < 1 || rel > NUM_FRETS) return null;
        const cx = stringX(i);
        const cy = fretY(rel - 1) + fretGap / 2;
        const finger = chord.fingers?.[i];
        return (
          <g key={`d-${i}`}>
            <circle cx={cx} cy={cy} r={dotRadius} fill="currentColor" />
            {finger && finger > 0 && (
              <text
                x={cx}
                y={cy}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={9}
                className="fill-background"
              >
                {finger}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function ChordLibrary() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CHORDS;
    return CHORDS.filter((c) => c.name.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search chords (e.g. Am, G7, Cmaj7)"
          className="pl-9"
          data-testid="input-chord-search"
        />
      </div>

      <ScrollArea className="h-[420px] pr-2">
        {filtered.length === 0 ? (
          <p
            className="py-8 text-center text-sm text-muted-foreground"
            data-testid="text-no-chords"
          >
            No chords match "{query}".
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {filtered.map((chord) => (
              <Card
                key={chord.name}
                className={cn("flex flex-col items-center gap-1 p-2")}
                data-testid={`card-chord-${chord.name}`}
              >
                <div className="w-full px-1">
                  <ChordDiagram chord={chord} />
                </div>
                <span
                  className="text-sm font-medium text-foreground"
                  data-testid={`text-chord-name-${chord.name}`}
                >
                  {chord.name}
                </span>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
