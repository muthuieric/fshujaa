"use client";

import { Play } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { useT } from "@/lib/i18n/client";
import { extractYouTubeId } from "@/lib/utils";

// Loaded only after pressing play, so opening a lesson costs almost no data
const MuxPlayer = dynamic(() => import("@mux/mux-player-react"), { ssr: false });

const STORAGE_KEY = "fs-data-saver";

type Connection = { saveData?: boolean; effectiveType?: string };

const readDataSaver = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return saved === "on";
  } catch {
    // Storage can be blocked. Fall through to the connection check.
  }
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  return !!connection?.saveData || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType || "");
};

interface LessonVideoProps {
  playbackId?: string | null;
  youtubeUrl?: string | null;
  title: string;
  /** Where the student stopped last time. Only our own videos can report this, not YouTube's. */
  startAt?: number;
  onPosition?: (seconds: number) => void;
}

const SAVE_EVERY = 30;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const LessonVideo = ({ playbackId, youtubeUrl, title, startAt = 0, onPosition }: LessonVideoProps) => {
  const t = useT();
  const youtubeId = extractYouTubeId(youtubeUrl || undefined);
  const [dataSaver, setDataSaver] = useState(false);
  const [playing, setPlaying] = useState<"mux" | "youtube" | null>(null);

  const [from, setFrom] = useState(startAt);
  const position = useRef(startAt);
  const savedPosition = useRef(startAt);
  const report = useRef(onPosition);
  useEffect(() => {
    report.current = onPosition;
  });

  const savePlace = () => {
    if (position.current === savedPosition.current) return;
    savedPosition.current = position.current;
    report.current?.(position.current);
  };

  // Leaving the lesson, closing the tab or switching to another app
  useEffect(() => {
    window.addEventListener("pagehide", savePlace);
    return () => {
      window.removeEventListener("pagehide", savePlace);
      savePlace();
    };
  }, []);

  const onTimeUpdate = (event: { target: EventTarget | null }) => {
    position.current = Math.floor((event.target as HTMLMediaElement).currentTime || 0);
    if (Math.abs(position.current - savedPosition.current) >= SAVE_EVERY) savePlace();
  };

  const onEnded = () => {
    // Watching again should start from the beginning
    position.current = 0;
    savePlace();
  };

  useEffect(() => setDataSaver(readDataSaver()), []);

  const toggle = () => {
    // The player starts again at the new quality, from the same place
    setFrom(position.current);
    setDataSaver(!dataSaver);
    try {
      localStorage.setItem(STORAGE_KEY, dataSaver ? "off" : "on");
    } catch {
      // Still applies to this page
    }
  };

  const playButton = (kind: "mux" | "youtube") => (
    <button
      type="button"
      onClick={() => setPlaying(kind)}
      className="aspect-video w-full rounded-lg bg-gray-900 text-white flex flex-col items-center justify-center gap-3 hover:bg-gray-800"
    >
      <span className="rounded-full bg-shujaa p-4 text-black"><Play className="h-7 w-7 fill-current" /></span>
      <span className="text-sm">{kind === "mux" && startAt > 5 ? t("Carry on from {time}", { time: clock(startAt) }) : t("Play video")}</span>
    </button>
  );

  if (!playbackId && !youtubeId) return null;

  return (
    <div className="max-w-[800px] space-y-3">
      {playbackId &&
        (playing === "mux" ? (
          <MuxPlayer key={String(dataSaver)} playbackId={playbackId} title={title} autoPlay startTime={from} onTimeUpdate={onTimeUpdate} onPause={savePlace} onEnded={onEnded} extraSourceParams={dataSaver ? { max_resolution: "360p" } : undefined} />
        ) : (
          playButton("mux")
        ))}
      {youtubeId &&
        (playing === "youtube" ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`}
            title={title}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="aspect-video w-full rounded-lg"
          />
        ) : (
          playButton("youtube")
        ))}
      {playbackId && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={dataSaver} onChange={toggle} className="h-4 w-4 accent-shujaa" />
          {t("Data saver: lower video quality")}
        </label>
      )}
    </div>
  );
};

export default LessonVideo;
