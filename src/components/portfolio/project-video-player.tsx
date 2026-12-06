"use client";

import { Maximize2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

interface ProjectVideoPlayerProps {
  src: string;
  title: string;
  paused?: boolean;
  onOpenTheater: () => void;
  className?: string;
}

export function ProjectVideoPlayer({
  src,
  title,
  paused = false,
  onOpenTheater,
  className,
}: ProjectVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const rangeRef = useRef<HTMLInputElement | null>(null);
  const isVisibleRef = useRef(false);
  const userPausedRef = useRef(false);
  const externalPausedRef = useRef(paused);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const syncProgressUi = (ratio: number) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${clamped})`;
    }
    if (rangeRef.current) {
      rangeRef.current.value = String(Math.round(clamped * 1000));
    }
  };

  useEffect(() => {
    externalPausedRef.current = paused;
    const video = videoRef.current;
    if (!video) return;

    const shouldPlay =
      isVisibleRef.current &&
      !document.hidden &&
      !userPausedRef.current &&
      !paused;
    if (shouldPlay) {
      if (video.paused) {
        void video.play().catch(() => {});
      }
      setIsPlaying(true);
    } else {
      if (!video.paused) {
        video.pause();
      }
      setIsPlaying(false);
    }
  }, [paused]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const syncPlayback = () => {
      const shouldPlay =
        isVisibleRef.current &&
        !document.hidden &&
        !userPausedRef.current &&
        !externalPausedRef.current;
      if (shouldPlay) {
        if (video.paused) {
          void video.play().catch(() => {});
        }
        setIsPlaying(true);
      } else {
        if (!video.paused) {
          video.pause();
        }
        setIsPlaying(false);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? false;
        syncPlayback();
      },
      { threshold: 0.25 },
    );

    observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      void video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      userPausedRef.current = true;
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const handleSeek = (ratio: number) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    const clamped = Math.max(0, Math.min(1, ratio));
    video.currentTime = clamped * video.duration;
    syncProgressUi(clamped);
  };

  return (
    <div className={className}>
      <div className="aspect-video overflow-hidden rounded-xl bg-neutral-950">
        <video
          ref={videoRef}
          src={src}
          loop
          muted={isMuted}
          playsInline
          preload="metadata"
          onClick={togglePlay}
          onTimeUpdate={(e) => {
            const target = e.currentTarget;
            if (target.duration > 0) {
              syncProgressUi(target.currentTime / target.duration);
            }
          }}
          className="size-full cursor-pointer object-cover"
        >
          <track kind="captions" />
        </video>
      </div>

      <div className="flex items-center gap-2.5">
        <Button
          size="icon-xs"
          variant="secondary"
          onClick={togglePlay}
          aria-label={
            isPlaying
              ? `Pausar vídeo de ${title}`
              : `Reproduzir vídeo de ${title}`
          }
        >
          {isPlaying ? (
            <Pause className="size-3.5" aria-hidden="true" />
          ) : (
            <Play className="size-3.5" aria-hidden="true" />
          )}
        </Button>

        <Button
          size="icon-xs"
          variant="secondary"
          onClick={toggleMute}
          aria-label={
            isMuted ? `Ativar som de ${title}` : `Silenciar vídeo de ${title}`
          }
        >
          {isMuted ? (
            <VolumeX className="size-3.5" aria-hidden="true" />
          ) : (
            <Volume2 className="size-3.5" aria-hidden="true" />
          )}
        </Button>

        <div className="relative flex flex-1 items-center py-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-accent"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <input
            ref={rangeRef}
            type="range"
            min={0}
            max={1000}
            defaultValue={0}
            onChange={(e) => handleSeek(Number(e.target.value) / 1000)}
            aria-label={`Progresso do vídeo de ${title}`}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </div>

        <Button
          size="icon-xs"
          variant="secondary"
          onClick={onOpenTheater}
          aria-label={`Abrir vídeo de ${title} em tela cheia`}
        >
          <Maximize2 className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
