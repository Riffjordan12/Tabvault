import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ExternalLink, Music, Globe, AlertCircle } from "lucide-react";

interface SongResult {
  id: number;
  title: string;
  artist: string;
  instruments: string[];
  hasChords: boolean;
  hasPlayer: boolean;
  url: string;
}

const TAB_SITES = (q: string) => [
  {
    name: "Ultimate Guitar",
    url: `https://www.ultimate-guitar.com/search.php?value=${encodeURIComponent(q)}`,
  },
  {
    name: "Songsterr",
    url: `https://www.songsterr.com/?pattern=${encodeURIComponent(q)}`,
  },
  {
    name: "GuitarProTabs",
    url: `https://guitarprotabs.net/search.php?search=${encodeURIComponent(q)}`,
  },
  {
    name: "911Tabs",
    url: `https://www.911tabs.com/tabs/search.html?search=${encodeURIComponent(q)}`,
  },
];

export function SongsterrSearch() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");

  const { data, isLoading, error } = useQuery<SongResult[]>({
    queryKey: [`/api/songsterr/search?pattern=${encodeURIComponent(query)}`],
    enabled: query.trim().length > 0,
  });

  const handleSearch = () => setQuery(input.trim());

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2" data-testid="button-open-songsterr">
          <Search className="h-4 w-4" />
          <span className="hidden sm:inline">Find Tabs</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Music className="h-5 w-5" />
            Find Tabs Online
          </DialogTitle>
          <DialogDescription>
            Search the Songsterr database and other tab sites for any song.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2">
          <Input
            placeholder="Search by song or artist…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            data-testid="input-songsterr"
            autoFocus
          />
          <Button onClick={handleSearch} data-testid="button-search-songsterr">
            <Search className="h-4 w-4" />
          </Button>
        </div>

        {query && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Globe className="h-3.5 w-3.5" />
            <span>Also search:</span>
            {TAB_SITES(query).map((site) => (
              <Button
                key={site.name}
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs gap-1"
                onClick={() => window.open(site.url, "_blank")}
                data-testid={`link-site-${site.name.replace(/\s+/g, "-").toLowerCase()}`}
              >
                {site.name}
                <ExternalLink className="h-3 w-3" />
              </Button>
            ))}
          </div>
        )}

        <ScrollArea className="flex-1 -mx-1 px-1">
          {!query ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Search className="h-10 w-10 mb-3 opacity-40" />
              <p className="text-sm">Search for a song to get started</p>
            </div>
          ) : isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground" data-testid="songsterr-error">
              <AlertCircle className="h-10 w-10 mb-3 text-destructive" />
              <p className="text-sm">Could not reach Songsterr. Try the other sites above.</p>
            </div>
          ) : data && data.length > 0 ? (
            <div className="space-y-2" data-testid="songsterr-results">
              {data.map((song) => (
                <button
                  key={song.id}
                  onClick={() => window.open(song.url, "_blank")}
                  className="w-full flex items-start gap-3 p-3 rounded-md border text-left hover-elevate active-elevate-2"
                  data-testid={`song-result-${song.id}`}
                >
                  <Music className="h-5 w-5 mt-0.5 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{song.title}</p>
                    <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {song.hasPlayer && (
                        <Badge variant="secondary" className="text-xs">Player</Badge>
                      )}
                      {song.hasChords && (
                        <Badge variant="secondary" className="text-xs">Chords</Badge>
                      )}
                      {song.instruments.slice(0, 3).map((inst) => (
                        <Badge key={inst} variant="outline" className="text-xs">
                          {inst}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <p className="text-sm">No results found. Try the other tab sites above.</p>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
