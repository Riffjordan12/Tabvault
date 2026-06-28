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
import { Wrench, Mic, Timer, Music2, Grid3x3, Guitar } from "lucide-react";
import GuitarTuner from "./tools/guitar-tuner";
import Metronome from "./tools/metronome";
import ChordLibrary from "./tools/chord-library";
import ScaleVisualizer from "./tools/scale-visualizer";
import CapoTranspose from "./tools/capo-transpose";

export function ToolsDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2" data-testid="button-open-tools">
          <Wrench className="h-4 w-4" />
          <span className="hidden sm:inline">Tools</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[88vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            Guitar Tools
          </DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="tuner" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="tuner" className="gap-1.5" data-testid="tab-tuner">
              <Mic className="h-4 w-4" />
              <span className="hidden sm:inline">Tuner</span>
            </TabsTrigger>
            <TabsTrigger value="metronome" className="gap-1.5" data-testid="tab-metronome">
              <Timer className="h-4 w-4" />
              <span className="hidden sm:inline">Metronome</span>
            </TabsTrigger>
            <TabsTrigger value="chords" className="gap-1.5" data-testid="tab-chords">
              <Guitar className="h-4 w-4" />
              <span className="hidden sm:inline">Chords</span>
            </TabsTrigger>
            <TabsTrigger value="scales" className="gap-1.5" data-testid="tab-scales">
              <Grid3x3 className="h-4 w-4" />
              <span className="hidden sm:inline">Scales</span>
            </TabsTrigger>
            <TabsTrigger value="capo" className="gap-1.5" data-testid="tab-capo">
              <Music2 className="h-4 w-4" />
              <span className="hidden sm:inline">Capo</span>
            </TabsTrigger>
          </TabsList>
          <div className="flex-1 overflow-y-auto mt-4 pr-1">
            <TabsContent value="tuner" className="mt-0">
              <GuitarTuner />
            </TabsContent>
            <TabsContent value="metronome" className="mt-0">
              <Metronome />
            </TabsContent>
            <TabsContent value="chords" className="mt-0">
              <ChordLibrary />
            </TabsContent>
            <TabsContent value="scales" className="mt-0">
              <ScaleVisualizer />
            </TabsContent>
            <TabsContent value="capo" className="mt-0">
              <CapoTranspose />
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
