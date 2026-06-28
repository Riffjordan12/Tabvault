import { useMemo, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const NOTES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

const SCALES: Record<string, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  "major-pentatonic": [0, 2, 4, 7, 9],
  "minor-pentatonic": [0, 3, 5, 7, 10],
  blues: [0, 3, 5, 6, 7, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
};

const SCALE_LABELS: Record<string, string> = {
  major: "Major (Ionian)",
  minor: "Natural Minor (Aeolian)",
  "major-pentatonic": "Major Pentatonic",
  "minor-pentatonic": "Minor Pentatonic",
  blues: "Blues",
  dorian: "Dorian",
  mixolydian: "Mixolydian",
};

const NUM_FRETS = 15;
const FRET_MARKERS = [3, 5, 7, 9, 12];

const OPEN_STRINGS = [
  { label: "E", note: 4 },
  { label: "B", note: 11 },
  { label: "G", note: 7 },
  { label: "D", note: 2 },
  { label: "A", note: 9 },
  { label: "E", note: 4 },
];

const LEFT_PAD = 34;
const RIGHT_PAD = 12;
const TOP_PAD = 22;
const BOTTOM_PAD = 26;
const FRET_W = 44;
const STRING_SP = 30;
const DOT_R = 12;

export default function ScaleVisualizer() {
  const [root, setRoot] = useState("C");
  const [scaleType, setScaleType] = useState("major");

  const rootIndex = NOTES.indexOf(root);

  const scaleNotes = useMemo(() => {
    const intervals = SCALES[scaleType];
    return intervals.map((i) => (rootIndex + i) % 12);
  }, [rootIndex, scaleType]);

  const scaleNoteSet = useMemo(() => new Set(scaleNotes), [scaleNotes]);

  const width = LEFT_PAD + (NUM_FRETS + 1) * FRET_W + RIGHT_PAD;
  const height = TOP_PAD + (OPEN_STRINGS.length - 1) * STRING_SP + BOTTOM_PAD;

  const fretCenterX = (fret: number) => LEFT_PAD + fret * FRET_W + FRET_W / 2;
  const stringY = (s: number) => TOP_PAD + s * STRING_SP;

  return (
    <div className="space-y-4" data-testid="container-scale-visualizer">
      <div className="flex flex-wrap gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="select-root-note">Root Note</Label>
          <Select value={root} onValueChange={setRoot}>
            <SelectTrigger
              id="select-root-note"
              className="w-32"
              data-testid="select-root-note"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {NOTES.map((n) => (
                <SelectItem key={n} value={n} data-testid={`option-root-${n}`}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="select-scale-type">Scale Type</Label>
          <Select value={scaleType} onValueChange={setScaleType}>
            <SelectTrigger
              id="select-scale-type"
              className="w-56"
              data-testid="select-scale-type"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(SCALES).map((s) => (
                <SelectItem key={s} value={s} data-testid={`option-scale-${s}`}>
                  {SCALE_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-sm text-muted-foreground">Scale Notes</div>
        <div className="flex flex-wrap gap-2" data-testid="legend-scale-notes">
          {scaleNotes.map((n, idx) => (
            <Badge
              key={`${n}-${idx}`}
              variant={idx === 0 ? "default" : "secondary"}
              data-testid={`badge-note-${NOTES[n]}`}
            >
              {NOTES[n]}
            </Badge>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border bg-card p-2">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="max-w-none"
          data-testid="svg-fretboard"
        >
          {/* Fret marker dots */}
          {FRET_MARKERS.map((f) => {
            const cx = fretCenterX(f);
            const midY = TOP_PAD + ((OPEN_STRINGS.length - 1) * STRING_SP) / 2;
            if (f === 12) {
              return (
                <g key={`marker-${f}`}>
                  <circle
                    cx={cx}
                    cy={midY - STRING_SP}
                    r={4}
                    className="fill-muted-foreground/30"
                  />
                  <circle
                    cx={cx}
                    cy={midY + STRING_SP}
                    r={4}
                    className="fill-muted-foreground/30"
                  />
                </g>
              );
            }
            return (
              <circle
                key={`marker-${f}`}
                cx={cx}
                cy={midY}
                r={4}
                className="fill-muted-foreground/30"
              />
            );
          })}

          {/* Nut */}
          <line
            x1={LEFT_PAD + FRET_W}
            y1={TOP_PAD - 4}
            x2={LEFT_PAD + FRET_W}
            y2={stringY(OPEN_STRINGS.length - 1) + 4}
            className="stroke-foreground"
            strokeWidth={3}
          />

          {/* Fret lines */}
          {Array.from({ length: NUM_FRETS }).map((_, i) => {
            const x = LEFT_PAD + (i + 2) * FRET_W;
            return (
              <line
                key={`fret-${i}`}
                x1={x}
                y1={TOP_PAD}
                x2={x}
                y2={stringY(OPEN_STRINGS.length - 1)}
                className="stroke-border"
                strokeWidth={1}
              />
            );
          })}

          {/* Strings */}
          {OPEN_STRINGS.map((s, si) => (
            <line
              key={`string-${si}`}
              x1={LEFT_PAD + FRET_W}
              y1={stringY(si)}
              x2={width - RIGHT_PAD}
              y2={stringY(si)}
              className="stroke-muted-foreground/50"
              strokeWidth={1}
            />
          ))}

          {/* String labels */}
          {OPEN_STRINGS.map((s, si) => (
            <text
              key={`label-${si}`}
              x={12}
              y={stringY(si) + 4}
              className="fill-muted-foreground text-[11px]"
              textAnchor="middle"
            >
              {s.label}
            </text>
          ))}

          {/* Fret numbers */}
          {Array.from({ length: NUM_FRETS + 1 }).map((_, f) => (
            <text
              key={`fretnum-${f}`}
              x={fretCenterX(f)}
              y={height - 8}
              className="fill-muted-foreground text-[10px]"
              textAnchor="middle"
            >
              {f}
            </text>
          ))}

          {/* Notes */}
          {OPEN_STRINGS.map((s, si) =>
            Array.from({ length: NUM_FRETS + 1 }).map((_, f) => {
              const noteIndex = (s.note + f) % 12;
              if (!scaleNoteSet.has(noteIndex)) return null;
              const isRoot = noteIndex === rootIndex;
              const cx = fretCenterX(f);
              const cy = stringY(si);
              return (
                <g
                  key={`note-${si}-${f}`}
                  data-testid={`note-${s.label}${si}-fret${f}`}
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={DOT_R}
                    className={cn(
                      isRoot
                        ? "fill-primary stroke-primary"
                        : "fill-secondary stroke-border",
                    )}
                    strokeWidth={1}
                  />
                  <text
                    x={cx}
                    y={cy + 3.5}
                    textAnchor="middle"
                    className={cn(
                      "text-[10px] font-medium",
                      isRoot
                        ? "fill-primary-foreground"
                        : "fill-secondary-foreground",
                    )}
                  >
                    {NOTES[noteIndex]}
                  </text>
                </g>
              );
            }),
          )}
        </svg>
      </div>
    </div>
  );
}
