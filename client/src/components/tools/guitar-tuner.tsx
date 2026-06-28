import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const NOTE_NAMES = [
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

const STANDARD_STRINGS = [
  { label: "E2", freq: 82.41 },
  { label: "A2", freq: 110.0 },
  { label: "D3", freq: 146.83 },
  { label: "G3", freq: 196.0 },
  { label: "B3", freq: 246.94 },
  { label: "E4", freq: 329.63 },
];

interface NoteInfo {
  name: string;
  octave: number;
  cents: number;
  frequency: number;
}

function frequencyToNote(frequency: number): NoteInfo {
  const noteNum = 12 * (Math.log2(frequency / 440)) + 69;
  const rounded = Math.round(noteNum);
  const cents = Math.floor((noteNum - rounded) * 100);
  const name = NOTE_NAMES[((rounded % 12) + 12) % 12];
  const octave = Math.floor(rounded / 12) - 1;
  return { name, octave, cents, frequency };
}

function autoCorrelate(buffer: Float32Array, sampleRate: number): number {
  const SIZE = buffer.length;
  let rms = 0;
  for (let i = 0; i < SIZE; i++) {
    const val = buffer[i];
    rms += val * val;
  }
  rms = Math.sqrt(rms / SIZE);
  if (rms < 0.01) {
    return -1;
  }

  let r1 = 0;
  let r2 = SIZE - 1;
  const threshold = 0.2;
  for (let i = 0; i < SIZE / 2; i++) {
    if (Math.abs(buffer[i]) < threshold) {
      r1 = i;
      break;
    }
  }
  for (let i = 1; i < SIZE / 2; i++) {
    if (Math.abs(buffer[SIZE - i]) < threshold) {
      r2 = SIZE - i;
      break;
    }
  }

  const trimmed = buffer.slice(r1, r2);
  const trimmedSize = trimmed.length;

  const c = new Array(trimmedSize).fill(0);
  for (let i = 0; i < trimmedSize; i++) {
    for (let j = 0; j < trimmedSize - i; j++) {
      c[i] += trimmed[j] * trimmed[j + i];
    }
  }

  let d = 0;
  while (d < trimmedSize - 1 && c[d] > c[d + 1]) {
    d++;
  }

  let maxval = -1;
  let maxpos = -1;
  for (let i = d; i < trimmedSize; i++) {
    if (c[i] > maxval) {
      maxval = c[i];
      maxpos = i;
    }
  }
  let t0 = maxpos;
  if (t0 <= 0) {
    return -1;
  }

  const x1 = c[t0 - 1];
  const x2 = c[t0];
  const x3 = c[t0 + 1] ?? c[t0];
  const a = (x1 + x3 - 2 * x2) / 2;
  const b = (x3 - x1) / 2;
  if (a) {
    t0 = t0 - b / (2 * a);
  }

  return sampleRate / t0;
}

export default function GuitarTuner() {
  const { toast } = useToast();
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState<NoteInfo | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const bufferRef = useRef<Float32Array | null>(null);

  const stopListening = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    bufferRef.current = null;
    setListening(false);
    setNote(null);
  };

  useEffect(() => {
    return () => {
      stopListening();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = () => {
    const analyser = analyserRef.current;
    const ctx = audioCtxRef.current;
    const buffer = bufferRef.current;
    if (!analyser || !ctx || !buffer) {
      return;
    }
    analyser.getFloatTimeDomainData(buffer);
    const freq = autoCorrelate(buffer, ctx.sampleRate);
    if (freq > 0) {
      setNote(frequencyToNote(freq));
    }
    rafRef.current = requestAnimationFrame(update);
  };

  const startListening = async () => {
    setErrorMessage(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      const msg = "Microphone access is not supported in this browser.";
      setErrorMessage(msg);
      toast({ title: "No microphone", description: msg, variant: "destructive" });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;
      bufferRef.current = new Float32Array(analyser.fftSize);
      setListening(true);
      rafRef.current = requestAnimationFrame(update);
    } catch (err) {
      const msg =
        err instanceof DOMException && err.name === "NotAllowedError"
          ? "Microphone permission was denied. Please allow access and try again."
          : "Could not access the microphone. Check your device and try again.";
      setErrorMessage(msg);
      toast({
        title: "Microphone error",
        description: msg,
        variant: "destructive",
      });
      stopListening();
    }
  };

  const cents = note?.cents ?? 0;
  const inTune = note !== null && Math.abs(cents) <= 5;
  const needlePercent = Math.max(-50, Math.min(50, cents)) + 50;

  let closestString: string | null = null;
  if (note) {
    let best = Infinity;
    for (const s of STANDARD_STRINGS) {
      const diff = Math.abs(s.freq - note.frequency);
      if (diff < best) {
        best = diff;
        closestString = s.label;
      }
    }
  }

  return (
    <div className="flex flex-col gap-6" data-testid="container-guitar-tuner">
      <div className="flex flex-col items-center gap-2">
        <div
          className={cn(
            "text-6xl font-bold tabular-nums",
            inTune ? "text-green-500" : "text-foreground",
          )}
          data-testid="text-detected-note"
        >
          {note ? `${note.name}${note.octave}` : "--"}
        </div>
        <div
          className="text-sm text-muted-foreground tabular-nums"
          data-testid="text-detected-frequency"
        >
          {note ? `${note.frequency.toFixed(2)} Hz` : "No signal"}
        </div>
        <div
          className={cn(
            "text-sm tabular-nums",
            inTune ? "text-green-500" : "text-muted-foreground",
          )}
          data-testid="text-detected-cents"
        >
          {note ? `${cents > 0 ? "+" : ""}${cents} cents` : ""}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="relative h-4 w-full rounded-md border bg-muted">
          <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-border" />
          <div
            className={cn(
              "absolute top-1/2 h-4 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all",
              inTune ? "bg-green-500" : "bg-primary",
            )}
            style={{ left: `${needlePercent}%` }}
            data-testid="indicator-cents-needle"
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>-50</span>
          <span>0</span>
          <span>+50</span>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-2">
        {STANDARD_STRINGS.map((s) => (
          <Card
            key={s.label}
            className={cn(
              "flex flex-col items-center gap-0.5 p-2",
              closestString === s.label &&
                "border-primary bg-primary/10",
            )}
            data-testid={`card-string-${s.label}`}
          >
            <span className="text-base font-semibold">{s.label}</span>
            <span className="text-[10px] text-muted-foreground tabular-nums">
              {s.freq.toFixed(2)}
            </span>
          </Card>
        ))}
      </div>

      <div className="flex flex-col items-center gap-2">
        {listening ? (
          <Button
            onClick={stopListening}
            variant="destructive"
            data-testid="button-stop-tuner"
          >
            <MicOff className="mr-2 h-4 w-4" />
            Stop
          </Button>
        ) : (
          <Button onClick={startListening} data-testid="button-start-tuner">
            <Mic className="mr-2 h-4 w-4" />
            Start Tuner
          </Button>
        )}
        {errorMessage && (
          <p
            className="text-center text-sm text-destructive"
            data-testid="text-tuner-error"
          >
            {errorMessage}
          </p>
        )}
      </div>
    </div>
  );
}
