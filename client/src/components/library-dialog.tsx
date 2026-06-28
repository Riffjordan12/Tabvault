import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileIcon } from "./file-icon";
import {
  Library,
  Star,
  Clock,
  ListMusic,
  Trash2,
  Plus,
  X,
} from "lucide-react";
import { useLibrary, entryKey, type LibraryEntry } from "@/lib/library";

interface LibraryDialogProps {
  onSelectEntry: (entry: LibraryEntry) => void;
}

export function LibraryDialog({ onSelectEntry }: LibraryDialogProps) {
  const [open, setOpen] = useState(false);
  const [newSetlistName, setNewSetlistName] = useState("");
  const {
    favorites,
    recent,
    setlists,
    clearRecent,
    createSetlist,
    deleteSetlist,
    removeFromSetlist,
  } = useLibrary();

  const handleOpen = (entry: LibraryEntry) => {
    onSelectEntry(entry);
    setOpen(false);
  };

  const renderList = (entries: LibraryEntry[], emptyText: string, removeFn?: (e: LibraryEntry) => void) => {
    if (entries.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
          <p className="text-sm">{emptyText}</p>
        </div>
      );
    }
    return (
      <div className="space-y-1">
        {entries.map((entry) => (
          <div
            key={entryKey(entry)}
            className="flex items-center gap-2 rounded-md border p-2"
            data-testid={`library-entry-${entryKey(entry)}`}
          >
            <button
              onClick={() => handleOpen(entry)}
              className="flex flex-1 items-center gap-2 min-w-0 text-left hover-elevate active-elevate-2 rounded p-1"
            >
              <FileIcon extension={entry.extension} className="h-5 w-5 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm truncate">{entry.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {entry.owner}/{entry.repo}
                </p>
              </div>
            </button>
            {removeFn && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0"
                onClick={() => removeFn(entry)}
                data-testid={`button-remove-${entryKey(entry)}`}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2" data-testid="button-open-library">
          <Library className="h-4 w-4" />
          <span className="hidden sm:inline">Library</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Library className="h-5 w-5" />
            My Library
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="favorites" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="favorites" className="gap-1.5" data-testid="tab-favorites">
              <Star className="h-4 w-4" />
              Favorites
            </TabsTrigger>
            <TabsTrigger value="recent" className="gap-1.5" data-testid="tab-recent">
              <Clock className="h-4 w-4" />
              Recent
            </TabsTrigger>
            <TabsTrigger value="setlists" className="gap-1.5" data-testid="tab-setlists">
              <ListMusic className="h-4 w-4" />
              Setlists
            </TabsTrigger>
          </TabsList>

          <ScrollArea className="flex-1 mt-4 pr-2">
            <TabsContent value="favorites" className="mt-0">
              {renderList(favorites, "No favorites yet. Star a tab to save it here.")}
            </TabsContent>

            <TabsContent value="recent" className="mt-0">
              {recent.length > 0 && (
                <div className="flex justify-end mb-2">
                  <Button variant="ghost" size="sm" onClick={clearRecent} data-testid="button-clear-recent">
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
              )}
              {renderList(recent, "No recently viewed tabs.")}
            </TabsContent>

            <TabsContent value="setlists" className="mt-0 space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="New setlist name…"
                  value={newSetlistName}
                  onChange={(e) => setNewSetlistName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && newSetlistName.trim()) {
                      createSetlist(newSetlistName.trim());
                      setNewSetlistName("");
                    }
                  }}
                  data-testid="input-new-setlist"
                />
                <Button
                  onClick={() => {
                    if (newSetlistName.trim()) {
                      createSetlist(newSetlistName.trim());
                      setNewSetlistName("");
                    }
                  }}
                  data-testid="button-create-setlist"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {setlists.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                  <p className="text-sm">No setlists yet. Create one above.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {setlists.map((setlist) => (
                    <div key={setlist.id} data-testid={`setlist-${setlist.id}`}>
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-sm font-medium flex items-center gap-2">
                          <ListMusic className="h-4 w-4" />
                          {setlist.name}
                          <span className="text-xs text-muted-foreground">
                            ({setlist.entries.length})
                          </span>
                        </h4>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => deleteSetlist(setlist.id)}
                          data-testid={`button-delete-setlist-${setlist.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      {renderList(
                        setlist.entries,
                        "Empty — add tabs from the viewer.",
                        (entry) => removeFromSetlist(setlist.id, entryKey(entry)),
                      )}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
