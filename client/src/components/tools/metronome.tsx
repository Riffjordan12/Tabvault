import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const MIN_BPM = 40;
const MAX_BPM = 240;

type TimeSignature = {
  label: string;
  beats: number;
  noteValue: number;
};

const TIME_SIGNATURES: Record<string, TimeSignature> = {
  "2/4": { label: "2/4", beats: 2, noteValue: 4 },
  "3/4": { label: "3/4", beats: 3, noteValue: 4 },
  "4/4": { label: "4/4", beats: 4, noteValue: 4 },
  "6/8": { label: "6/8", beats: 6, noteValue: 8 },
};

const clampBpm = (value: number) =>
  Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(value)));

export default function Metronome() {
  const [bpm, setBpm] = useState(120);
  const [signature, setSignature] = useState<string>("4/4");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(-1);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const nextNoteTimeRef = useRef(0);
  const beatCountRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const bpmRef = useRef(bpm);
  const beatsRef = useRef(TIME_SIGNATURES[signature].beats);
  const tapsRef = useRef<number[]>([]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    beatsRef.current = TIME_SIGNATURES[signature].beats;
    beatCountRef.current = 0;
  }, [signature]);

  const playClick = useCallback((time: number, isAccent: boolean) => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = isAccent ? 1500 : 1000;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(isAccent ? 0.9 : 0.6, time + 0.001);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.06);
  }, []);

  const scheduler = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const scheduleAheadTime = 0.1;
    const secondsPerBeat = 60.0 / bpmRef.current;

    while (nextNoteTimeRef.current < ctx.currentTime + scheduleAheadTime) {
      const beat = beatCountRef.current;
      const isAccent = beat === 0;
      const noteTime = nextNoteTimeRef.current;
      playClick(noteTime, isAccent);

      const delayMs = Math.max(0, (noteTime - ctx.currentTime) * 1000);
      window.setTimeout(() => setCurrentBeat(beat), delayMs);

      nextNoteTimeRef.current += secondsPerBeat;
      beatCountRef.current = (beat + 1) % beatsRef.current;
    }
  }, [playClick]);

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsPlaying(false);
    setCurrentBeat(-1);
    beatCountRef.current = 0;
  }, []);

  const start = useCallback(() => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    beatCountRef.current = 0;
    nextNoteTimeRef.current = ctx.currentTime + 0.05;
    timerRef.current = window.setInterval(scheduler, 25);
    setIsPlaying(true);
  }, [scheduler]);

  const toggle = useCallback(() => {
    if (isPlaying) {
      stop();
    } else {
      start();
    }
  }, [isPlaying, start, stop]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleTapTempo = useCallback(() => {
    const now = performance.now();
    const taps = tapsRef.current;
    if (taps.length > 0 && now - taps[taps.length - 1] > 2000) {
      taps.length = 0;
    }
    taps.push(now);
    if (taps.length > 4) {
      taps.shift();
    }
    if (taps.length >= 2) {
      const intervals: number[] = [];
      for (let i = 1; i < taps.length; i++) {
        intervals.push(taps[i] - taps[i - 1]);
      }
      const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      if (avg > 0) {
        setBpm(clampBpm(60000 / avg));
      }
    }
  }, []);

  const totalBeats = TIME_SIGNATURES[signature].beats;

  return (
    <div className="flex flex-col gap-6" data-testid="container-metronome">
      <div className="flex flex-col items-center gap-2">
        <span
          className="text-6xl font-semibold tabular-nums text-foreground"
          data-testid="text-bpm"
        >
          {bpm}
        </span>
        <span className="text-sm text-muted-foreground">BPM</span>
      </div>

      <div className="flex items-center justify-center gap-3">
        {Array.from({ length: totalBeats }).map((_, i) => {
          const isAccent = i === 0;
          const isActive = currentBeat === i;
          return (
            <div
              key={i}
              data-testid={`beat-dot-${i}`}
              className={cn(
                "rounded-full border transition-colors",
                isAccent ? "h-5 w-5" : "h-4 w-4",
                isActive
                  ? isAccent
                    ? "bg-primary border-primary"
                    : "bg-foreground border-foreground"
                  : "bg-muted border-border",
              )}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setBpm((b) => clampBpm(b - 1))}
          data-testid="button-bpm-decrease"
          aria-label="Decrease BPM"
        >
          <Minus className="h-4 w-4" />
        </Button>
        <Slider
          min={MIN_BPM}
          max={MAX_BPM}
          step={1}
          value={[bpm]}
          onValueChange={(v) => setBpm(clampBpm(v[0]))}
          className="flex-1"
          data-testid="slider-bpm"
        />
        <Button
          variant="outline"
          size="icon"
          onClick={() => setBpm((b) => clampBpm(b + 1))}
          data-testid="button-bpm-increase"
          aria-label="Increase BPM"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="metronome-bpm-input">Tempo</Label>
          <Input
            id="metronome-bpm-input"
            type="number"
            min={MIN_BPM}
            max={MAX_BPM}
            value={bpm}
            onChange={(e) => {
              const parsed = Number(e.target.value);
              if (!Number.isNaN(parsed)) {
                setBpm(clampBpm(parsed));
              }
            }}
            data-testid="input-bpm"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="metronome-signature">Time signature</Label>
          <Select value={signature} onValueChange={setSignature}>
            <SelectTrigger
              id="metronome-signature"
              data-testid="select-time-signature"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(TIME_SIGNATURES).map((key) => (
                <SelectItem
                  key={key}
                  value={key}
                  data-testid={`option-signature-${key.replace("/", "-")}`}
                >
                  {key}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          onClick={toggle}
          className="min-w-32"
          data-testid="button-toggle-metronome"
        >
          {isPlaying ? (
            <>
              <Square className="h-4 w-4" />
              Stop
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Start
            </>
          )}
        </Button>
        <Button
          variant="secondary"
          onClick={handleTapTempo}
          data-testid="button-tap-tempo"
        >
          Tap Tempo
        </Button>
      </div>
    </div>
  );
}
