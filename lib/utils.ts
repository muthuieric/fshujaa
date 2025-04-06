import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


export function extractYouTubeId(url?: string): string | null {
  if (!url) return null;
  
  // Regular expression to match various YouTube URL formats
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);

  // Return the video ID if found and valid (11 characters)
  return (match && match[2].length === 11) ? match[2] : null;
}