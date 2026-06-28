import { useEffect, useRef, useState, useCallback } from "react";
import * as alphaTab from "@coderline/alphatab";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Play,
  Pause,
  Square,
  Repeat,
  Timer,
  ListMusic,
  Printer,
  ZoomIn,
  ZoomOut,
  AlertCircle,
  Loader2,
  Gauge,
  AlignJustify,
  StretchHorizontal,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AlphaTabPlayerProps {
  owner: string;
  repo: string;
  path: string;
  fileName: string;
}

interface TrackInfo {
  index: number;
  name: string;
}

export function AlphaTabPlayer({ owner, repo, path, fileName }: AlphaTabPlayerProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const renderRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<alphaTab.AlphaTabApi | null>(null);
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isRendering, setIsRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [soundFontProgress, setSoundFontProgress] = useState(0);

  const [tracks, setTracks] = useState<TrackInfo[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<string>("all");

  const [speed, setSpeed] = useState(100);
  const [zoom, setZoom] = useState(100);
  const [metronome, setMetronome] = useState(false);
  const [countIn, setCountIn] = useState(false);
  const [looping, setLooping] = useState(false);
  const [layout, setLayout] = useState<"page" | "horizontal">("page");

  const [songTitle, setSongTitle] = useState("");
  const [songArtist, setSongArtist] = useState("");

  // Initialize the AlphaTab API once
  useEffect(() => {
    if (!renderRef.current) return;

    const isDark = document.documentElement.classList.contains("dark");

    const api = new alphaTab.AlphaTabApi(renderRef.current, {
      core: {
        engine: "svg",
        logLevel: alphaTab.LogLevel.Error,
      },
      display: {
        layoutMode: alphaTab.LayoutMode.Page,
        scale: 1.0,
        resources: isDark
          ? {
              mainGlyphColor: "#e5e7eb",
              secondaryGlyphColor: "#9ca3af",
              staffLineColor: "#4b5563",
              barSeparatorColor: "#6b7280",
              barNumberColor: "#f59e0b",
              scoreInfoColor: "#e5e7eb",
            }
          : undefined,
      },
      player: {
        enablePlayer: true,
        enableCursor: true,
        enableUserInteraction: true,
        scrollElement: viewportRef.current ?? undefined,
        scrollMode: alphaTab.ScrollMode.Continuous,
      },
    });

    apiRef.current = api;

    api.scoreLoaded.on((score) => {
      setSongTitle(score.title || fileName);
      setSongArtist(score.artist || "");
      setTracks(
        score.tracks.map((t) => ({
          index: t.index,
          name: t.name || `Track ${t.index + 1}`,
        })),
      );
      setSelectedTrack("all");
    });

    api.renderStarted.on(() => setIsRendering(true));
    api.renderFinished.on(() => {
      setIsRendering(false);
      setIsLoading(false);
    });

    api.soundFontLoad.on((e) => {
      if (e.total > 0) {
        setSoundFontProgress(Math.floor((e.loaded / e.total) * 100));
      }
    });
    api.playerReady.on(() => setIsPlayerReady(true));
    api.playerStateChanged.on((e) => {
      setIsPlaying(e.state === alphaTab.synth.PlayerState.Playing);
    });

    api.error.on((e) => {
      console.error("AlphaTab error:", e);
      setError("Could not render this Guitar Pro file.");
      setIsLoading(false);
    });

    return () => {
      try {
        api.destroy();
      } catch {
        /* noop */
      }
      apiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load the file whenever the path changes
  useEffect(() => {
    const api = apiRef.current;
    if (!api || !path) return;

    const controller = new AbortController();
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    setIsPlayerReady(false);
    setIsPlaying(false);
    setTracks([]);
    setSelectedTrack("all");
    setSongTitle("");
    setSongArtist("");
    setSoundFontProgress(0);

    (async () => {
      try {
        const res = await fetch(
          `/api/github/raw/${owner}/${repo}?path=${encodeURIComponent(path)}`,
          { credentials: "include", signal: controller.signal },
        );
        if (!res.ok) throw new Error(`Failed to fetch file (${res.status})`);
        const buffer = await res.arrayBuffer();
        if (cancelled) return;
        api.load(new Uint8Array(buffer));
      } catch (err: any) {
        if (!cancelled && err?.name !== "AbortError") {
          setError(err?.message || "Failed to load file");
          setIsLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [owner, repo, path]);

  const handlePlayPause = useCallback(() => {
    const api = apiRef.current;
    if (!api) return;
    if (!isPlayerReady) {
      toast({
        title: "Loading audio…",
        description: "The instrument sounds are still loading.",
      });
      return;
    }
    api.playPause();
  }, [isPlayerReady, toast]);

  const handleStop = useCallback(() => {
    apiRef.current?.stop();
  }, []);

  const handleSpeed = useCallback((value: number) => {
    setSpeed(value);
    if (apiRef.current) apiRef.current.playbackSpeed = value / 100;
  }, []);

  const handleZoom = useCallback((value: number) => {
    const api = apiRef.current;
    if (!api) return;
    const clamped = Math.min(200, Math.max(40, value));
    setZoom(clamped);
    api.settings.display.scale = clamped / 100;
    api.updateSettings();
    api.render();
  }, []);

  const toggleMetronome = useCallback(() => {
    const api = apiRef.current;
    if (!api) return;
    const next = !metronome;
    setMetronome(next);
    api.metronomeVolume = next ? 1 : 0;
  }, [metronome]);

  const toggleCountIn = useCallback(() => {
    const api = apiRef.current;
    if (!api) return;
    const next = !countIn;
    setCountIn(next);
    api.countInVolume = next ? 1 : 0;
  }, [countIn]);

  const toggleLoop = useCallback(() => {
    const api = apiRef.current;
    if (!api) return;
    const next = !looping;
    setLooping(next);
    api.isLooping = next;
  }, [looping]);

  const handleLayout = useCallback((mode: "page" | "horizontal") => {
    const api = apiRef.current;
    if (!api) return;
    setLayout(mode);
    api.settings.display.layoutMode =
      mode === "page" ? alphaTab.LayoutMode.Page : alphaTab.LayoutMode.Horizontal;
    api.updateSettings();
    api.render();
  }, []);

  const handleTrackChange = useCallback((value: string) => {
    const api = apiRef.current;
    if (!api || !api.score) return;
    setSelectedTrack(value);
    if (value === "all") {
      api.renderTracks(api.score.tracks);
    } else {
      const idx = parseInt(value, 10);
      const track = api.score.tracks.find((t) => t.index === idx);
      if (track) api.renderTracks([track]);
    }
  }, []);

  const handlePrint = useCallback(() => {
    apiRef.current?.print(undefined, undefined);
  }, []);

  if (error) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full text-muted-foreground p-6"
        data-testid="alphatab-error"
      >
        <AlertCircle className="h-12 w-12 mb-3 text-destructive" />
        <p className="text-sm text-center max-w-md" data-testid="text-alphatab-error">
          {error}
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() =>
            window.open(
              `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${path}`,
              "_blank",
            )
          }
          data-testid="button-alphatab-download"
        >
          Download instead
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" data-testid="alphatab-player">
      {/* Transport / controls toolbar */}
      <div className="flex items-center gap-1 p-2 border-b flex-wrap bg-background">
        <Button
          size="icon"
          variant={isPlaying ? "default" : "outline"}
          onClick={handlePlayPause}
          disabled={isLoading}
          data-testid="button-play-pause"
          title={isPlayerReady ? "Play / Pause" : "Loading audio…"}
        >
          {!isPlayerReady && !isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={handleStop}
          disabled={isLoading}
          data-testid="button-stop"
          title="Stop"
        >
          <Square className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-border mx-1" />

        <Button
          size="icon"
          variant={metronome ? "default" : "ghost"}
          onClick={toggleMetronome}
          data-testid="button-metronome"
          title="Metronome"
        >
          <Timer className="h-4 w-4" />
        </Button>
        <Button
          size="icon"
          variant={countIn ? "default" : "ghost"}
          onClick={toggleCountIn}
          data-testid="button-count-in"
          title="Count-in"
        >
          <Gauge className="h-4 w-4" />
        </Button>
        <Button
          size="icon"
          variant={looping ? "default" : "ghost"}
          onClick={toggleLoop}
          data-testid="button-loop"
          title="Loop"
        >
          <Repeat className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Speed */}
        <div className="flex items-center gap-2 min-w-[140px]" data-testid="control-speed">
          <Gauge className="h-4 w-4 text-muted-foreground shrink-0" />
          <Slider
            value={[speed]}
            min={25}
            max={200}
            step={5}
            onValueChange={(v) => handleSpeed(v[0])}
            className="w-20"
            data-testid="slider-speed"
          />
          <span className="text-xs tabular-nums w-10 text-muted-foreground" data-testid="text-speed">
            {speed}%
          </span>
        </div>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Zoom */}
        <Button size="icon" variant="ghost" onClick={() => handleZoom(zoom - 10)} data-testid="button-zoom-out">
          <ZoomOut className="h-4 w-4" />
        </Button>
        <span className="text-xs tabular-nums w-10 text-center text-muted-foreground" data-testid="text-zoom">
          {zoom}%
        </span>
        <Button size="icon" variant="ghost" onClick={() => handleZoom(zoom + 10)} data-testid="button-zoom-in">
          <ZoomIn className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Layout toggle */}
        <Button
          size="icon"
          variant={layout === "page" ? "default" : "ghost"}
          onClick={() => handleLayout("page")}
          data-testid="button-layout-page"
          title="Page layout"
        >
          <AlignJustify className="h-4 w-4" />
        </Button>
        <Button
          size="icon"
          variant={layout === "horizontal" ? "default" : "ghost"}
          onClick={() => handleLayout("horizontal")}
          data-testid="button-layout-horizontal"
          title="Horizontal layout"
        >
          <StretchHorizontal className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-border mx-1" />

        <Button size="icon" variant="ghost" onClick={handlePrint} data-testid="button-print" title="Print">
          <Printer className="h-4 w-4" />
        </Button>

        {/* Track selector */}
        {tracks.length > 0 && (
          <div className="flex items-center gap-2 ml-auto" data-testid="control-track">
            <ListMusic className="h-4 w-4 text-muted-foreground" />
            <Select value={selectedTrack} onValueChange={handleTrackChange}>
              <SelectTrigger className="h-8 w-[180px]" data-testid="select-track">
                <SelectValue placeholder="Track" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" data-testid="track-option-all">
                  All tracks ({tracks.length})
                </SelectItem>
                {tracks.map((t) => (
                  <SelectItem key={t.index} value={String(t.index)} data-testid={`track-option-${t.index}`}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Song info */}
      {(songTitle || songArtist) && (
        <div className="flex items-center gap-2 px-4 py-2 border-b bg-muted/30">
          <span className="font-medium text-sm" data-testid="text-song-title">
            {songTitle}
          </span>
          {songArtist && (
            <span className="text-xs text-muted-foreground" data-testid="text-song-artist">
              — {songArtist}
            </span>
          )}
          {isPlayerReady ? (
            <Badge variant="secondary" className="ml-auto text-xs">
              Interactive
            </Badge>
          ) : (
            <Badge variant="outline" className="ml-auto text-xs">
              Loading audio {soundFontProgress > 0 ? `${soundFontProgress}%` : "…"}
            </Badge>
          )}
        </div>
      )}

      {/* Notation viewport */}
      <div ref={viewportRef} className="relative flex-1 overflow-auto bg-white dark:bg-zinc-900" data-testid="alphatab-viewport">
        {isLoading && (
          <div className="p-6 space-y-3" data-testid="alphatab-loading">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        )}
        <div
          ref={renderRef}
          className={isLoading ? "hidden" : ""}
          data-testid="alphatab-surface"
        />
        {isRendering && !isLoading && (
          <div className="absolute bottom-4 right-4 flex items-center gap-2 text-xs text-muted-foreground bg-background/80 px-2 py-1 rounded">
            <Loader2 className="h-3 w-3 animate-spin" /> Rendering…
          </div>
        )}
      </div>
    </div>
  );
}
