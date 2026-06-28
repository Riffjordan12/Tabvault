import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Minus, Plus, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const SHARP_NOTES = [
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
const FLAT_NOTES = [
  "C",
  "Db",
  "D",
  "Eb",
  "E",
  "F",
  "Gb",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
];

const NOTE_TO_INDEX: Record<string, number> = {
  C: 0,
  "C#": 1,
  Db: 1,
  D: 2,
  "D#": 3,
  Eb: 3,
  E: 4,
  "E#": 5,
  Fb: 4,
  F: 5,
  "F#": 6,
  Gb: 6,
  G: 7,
  "G#": 8,
  Ab: 8,
  A: 9,
  "A#": 10,
  Bb: 10,
  B: 11,
  "B#": 0,
  Cb: 11,
};

function indexToNote(idx: number, preferSharps: boolean): string {
  const wrapped = ((idx % 12) + 12) % 12;
  return preferSharps ? SHARP_NOTES[wrapped] : FLAT_NOTES[wrapped];
}

function transposeRoot(
  part: string,
  semitones: number,
  preferSharps: boolean,
): string | null {
  const m = part.match(/^([A-G])([#b]?)(.*)$/);
  if (!m) return null;
  const root = m[1] + m[2];
  const idx = NOTE_TO_INDEX[root];
  if (idx === undefined) return null;
  return indexToNote(idx + semitones, preferSharps) + m[3];
}

function transposeChord(
  token: string,
  semitones: number,
  preferSharps: boolean,
): string {
  const parts = token.split("/");
  const out = parts.map((p) => transposeRoot(p, semitones, preferSharps));
  if (out.some((p) => p === null)) return token;
  return out.join("/");
}

const KEY_OPTIONS = [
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

export default function CapoTranspose() {
  const { toast } = useToast();
  const [input, setInput] = useState("C G Am F");
  const [semitones, setSemitones] = useState(0);
  const [preferSharps, setPreferSharps] = useState(true);

  const [songKey, setSongKey] = useState("D");
  const [shapeKey, setShapeKey] = useState("C");

  const tokens = useMemo(
    () => input.split(/[\s,]+/).filter((t) => t.length > 0),
    [input],
  );

  const transposed = useMemo(
    () => tokens.map((t) => transposeChord(t, semitones, preferSharps)),
    [tokens, semitones, preferSharps],
  );

  const capoFret = useMemo(() => {
    const song = NOTE_TO_INDEX[songKey];
    const shape = NOTE_TO_INDEX[shapeKey];
    if (song === undefined || shape === undefined) return null;
    return ((song - shape) % 12 + 12) % 12;
  }, [songKey, shapeKey]);

  const semitoneLabel =
    semitones > 0 ? `+${semitones}` : semitones < 0 ? `${semitones}` : "0";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transposed.join(" "));
      toast({ title: "Copied", description: "Transposed chords copied." });
    } catch {
      toast({
        title: "Copy failed",
        description: "Clipboard is not available.",
        variant: "destructive",
      });
    }
  };

  return (
    <Tabs defaultValue="transpose" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="transpose" data-testid="tab-transpose">
          Transpose
        </TabsTrigger>
        <TabsTrigger value="capo" data-testid="tab-capo">
          Capo
        </TabsTrigger>
      </TabsList>

      <TabsContent value="transpose" className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="chords-input">Chords</Label>
          <Textarea
            id="chords-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. C G Am F  or  G/B D Em7"
            className="min-h-24 font-mono"
            data-testid="input-chords"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSemitones((s) => s - 1)}
              data-testid="button-semitone-down"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span
              className="min-w-12 text-center font-mono text-lg font-semibold"
              data-testid="text-semitones"
            >
              {semitoneLabel}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSemitones((s) => s + 1)}
              data-testid="button-semitone-up"
            >
              <Plus className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">semitones</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSemitones(0)}
              data-testid="button-reset-transpose"
            >
              Reset
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPreferSharps((p) => !p)}
              data-testid="button-toggle-accidental"
            >
              {preferSharps ? "Sharps (\u266F)" : "Flats (\u266D)"}
            </Button>
          </div>
        </div>

        <Card className="p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <Label className="text-muted-foreground">Result</Label>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              disabled={transposed.length === 0}
              data-testid="button-copy-result"
            >
              <Copy className="mr-2 h-4 w-4" />
              Copy
            </Button>
          </div>
          {transposed.length === 0 ? (
            <p className="text-sm text-muted-foreground" data-testid="text-empty-result">
              Enter some chords above.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2" data-testid="list-transposed">
              {transposed.map((chord, i) => (
                <span
                  key={`${chord}-${i}`}
                  className="rounded-md bg-muted px-2 py-1 font-mono text-sm text-foreground"
                  data-testid={`text-chord-${i}`}
                >
                  {chord}
                </span>
              ))}
            </div>
          )}
        </Card>
      </TabsContent>

      <TabsContent value="capo" className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Pick the key the song is in, and the chord shapes you'd like to play.
          We'll tell you where to put the capo.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="song-key">Song key (sounds like)</Label>
            <Select value={songKey} onValueChange={setSongKey}>
              <SelectTrigger id="song-key" data-testid="select-song-key">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {KEY_OPTIONS.map((k) => (
                  <SelectItem
                    key={k}
                    value={k}
                    data-testid={`option-song-${k}`}
                  >
                    {k}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="shape-key">Shape key (play as)</Label>
            <Select value={shapeKey} onValueChange={setShapeKey}>
              <SelectTrigger id="shape-key" data-testid="select-shape-key">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {KEY_OPTIONS.map((k) => (
                  <SelectItem
                    key={k}
                    value={k}
                    data-testid={`option-shape-${k}`}
                  >
                    {k}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card className="p-6 text-center">
          {capoFret === null ? (
            <p className="text-sm text-muted-foreground">Select two keys.</p>
          ) : capoFret === 0 ? (
            <div data-testid="text-capo-result">
              <p className="text-2xl font-semibold text-foreground">No capo</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Play {shapeKey} shapes with no capo.
              </p>
            </div>
          ) : (
            <div data-testid="text-capo-result">
              <p className="text-sm text-muted-foreground">Place capo on</p>
              <p className="text-3xl font-bold text-foreground">
                Fret {capoFret}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Play {shapeKey} shapes to sound in {songKey}.
              </p>
            </div>
          )}
        </Card>
      </TabsContent>
    </Tabs>
  );
}
