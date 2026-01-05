import { 
  FileText, 
  FileMusic, 
  FileArchive, 
  File, 
  Folder,
  Music
} from "lucide-react";
import { getFileCategory } from "@shared/schema";

interface FileIconProps {
  extension?: string;
  isDirectory?: boolean;
  className?: string;
}

export function FileIcon({ extension, isDirectory, className = "h-5 w-5" }: FileIconProps) {
  if (isDirectory) {
    return <Folder className={`${className} text-amber-500`} />;
  }

  if (!extension) {
    return <File className={className} />;
  }

  const category = getFileCategory(extension);

  switch (category) {
    case 'Guitar Pro':
      return <Music className={`${className} text-orange-500`} />;
    case 'Power Tab':
      return <FileMusic className={`${className} text-purple-500`} />;
    case 'MuseScore':
      return <FileMusic className={`${className} text-blue-500`} />;
    case 'LilyPond':
      return <FileText className={`${className} text-green-500`} />;
    case 'ChordPro':
      return <FileText className={`${className} text-cyan-500`} />;
    case 'TuxGuitar':
      return <FileMusic className={`${className} text-teal-500`} />;
    case 'Tabledit':
      return <FileMusic className={`${className} text-indigo-500`} />;
    case 'Text Tab':
      return <FileText className={`${className} text-muted-foreground`} />;
    case 'PDF':
      return <FileText className={`${className} text-red-500`} />;
    case 'Archive':
      return <FileArchive className={`${className} text-yellow-600`} />;
    default:
      return <File className={className} />;
  }
}
