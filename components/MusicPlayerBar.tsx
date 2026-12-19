"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { siteMusic } from "@/app/music";
import { isFramed } from "@/lib/is-framed";

const DISMISS_KEY = "site-music-dismissed";
const SCRIPT_SRC = "https://www.youtube.com/iframe_api";
const YT_PLAYING = 1;

type PlayerStatus = "loading" | "ready" | "error";

function loadYouTubeApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();

  return new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    if (existing) {
      if (window.YT?.Player) resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    document.head.appendChild(script);
  });
}

function PrevIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M6 6h2v12H6V6zm3.5 6 8.5 6V6l-8.5 6z" />
    </svg>
  );
}

function NextIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M16 6h2v12h-2V6zM6 18l8.5-6L6 6v12z" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M8 5v14l11-7L8 5z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
    </svg>
  );
}

function MusicIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

export function MusicPlayerBar() {
  const reactId = useId().replace(/:/g, "");
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YT.Player | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState<PlayerStatus>("loading");
  const [trackTitle, setTrackTitle] = useState<string>(siteMusic.title);
  const [coverSrc, setCoverSrc] = useState<string | null>(null);
  const [framed, setFramed] = useState(false);

  useEffect(() => {
    setFramed(isFramed());
    try {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  const refreshTrack = useCallback((player: YT.Player) => {
    try {
      const data = player.getVideoData();
      const next = data.title?.trim();
      if (next) setTrackTitle(next);
      const videoId = data.video_id?.trim();
      if (videoId) {
        setCoverSrc(`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`);
      }
    } catch {
      /* ignore until cued */
    }
  }, []);

  useEffect(() => {
    if (!siteMusic.enabled || dismissed || isFramed()) return;
    let cancelled = false;

    const mount = async () => {
      try {
        await loadYouTubeApi();
        if (cancelled || !window.YT?.Player || !hostRef.current) return;

        playerRef.current?.destroy();
        playerRef.current = new window.YT.Player(hostRef.current, {
          height: "180",
          width: "320",
          playerVars: {
            autoplay: 0,
            controls: 1,
            disablekb: 0,
            fs: 0,
            list: siteMusic.playlistId,
            listType: "playlist",
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              setStatus("ready");
              refreshTrack(event.target);
            },
            onStateChange: (event) => {
              if (cancelled) return;
              setPlaying(event.data === YT_PLAYING);
              refreshTrack(event.target);
            },
            onError: () => {
              if (cancelled) return;
              setStatus("error");
            },
          },
        });
      } catch {
        if (!cancelled) setStatus("error");
      }
    };

    void mount();

    return () => {
      cancelled = true;
      try {
        playerRef.current?.destroy();
      } catch {
        /* ignore */
      }
      playerRef.current = null;
    };
  }, [dismissed, refreshTrack]);

  const dismiss = useCallback(() => {
    try {
      playerRef.current?.pauseVideo();
    } catch {
      /* ignore */
    }
    setPlaying(false);
    setExpanded(false);
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
  }, []);

  const reopen = useCallback(() => {
    setStatus("loading");
    setDismissed(false);
    try {
      sessionStorage.removeItem(DISMISS_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player || status !== "ready") return;
    try {
      if (playing) player.pauseVideo();
      else player.playVideo();
    } catch {
      setStatus("error");
    }
  }, [playing, status]);

  const previous = useCallback(() => {
    try {
      playerRef.current?.previousVideo();
    } catch {
      /* ignore */
    }
  }, []);

  const next = useCallback(() => {
    try {
      playerRef.current?.nextVideo();
    } catch {
      /* ignore */
    }
  }, []);

  if (!siteMusic.enabled || framed) return null;

  if (dismissed) {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-end p-3 lg:pl-56">
        <button
          type="button"
          onClick={reopen}
          className="pointer-events-auto focus-ring inline-flex items-center gap-2 rounded-md border border-hairline bg-surface px-3 py-2 text-caption-md text-on-dark shadow-[0_8px_24px_rgb(var(--color-canvas)/0.45)]"
          aria-label="Show music player"
        >
          <MusicIcon />
          Music
        </button>
      </div>
    );
  }

  const controlsDisabled = status !== "ready";

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 border-t border-hairline bg-surface/95 backdrop-blur-sm lg:left-56"
      role="region"
      aria-label="Music player"
    >
      {/* Single stable host: off-canvas when collapsed, in-bar when expanded */}
      <div
        className={[
          "overflow-hidden rounded-md border border-hairline bg-canvas motion-safe:transition-opacity motion-safe:duration-200",
          expanded
            ? "mx-gutter mt-3 h-[11.25rem] w-full max-w-sm opacity-100"
            : "pointer-events-none absolute left-[-9999px] top-0 h-[180px] w-[320px] opacity-0",
        ].join(" ")}
        aria-hidden={!expanded}
      >
        <div
          ref={hostRef}
          id={`yt-music-host-${reactId}`}
          className="h-full w-full [&_iframe]:h-full [&_iframe]:w-full"
        />
      </div>

      {expanded ? (
        <div className="px-gutter pt-2">
          <a
            href={siteMusic.playlistUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring text-caption-md text-primary underline-offset-2 hover:underline"
          >
            Open in YouTube Music
          </a>
        </div>
      ) : null}

      <div className="flex items-center gap-2 px-gutter py-2.5 sm:gap-3">
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md border border-hairline bg-canvas sm:h-12 sm:w-12">
          {coverSrc ? (
            <img
              src={coverSrc}
              alt=""
              width={48}
              height={48}
              className="h-full w-full object-cover"
              decoding="async"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-on-dark-mute">
              <MusicIcon />
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-md text-on-dark hover:bg-surface-card disabled:opacity-40"
            aria-label="Previous track"
            disabled={controlsDisabled}
            onClick={previous}
          >
            <PrevIcon />
          </button>
          <button
            type="button"
            className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary text-button-fg disabled:opacity-40"
            aria-label={playing ? "Pause" : "Play"}
            disabled={controlsDisabled}
            onClick={togglePlay}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button
            type="button"
            className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-md text-on-dark hover:bg-surface-card disabled:opacity-40"
            aria-label="Next track"
            disabled={controlsDisabled}
            onClick={next}
          >
            <NextIcon />
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-caption-sm uppercase tracking-[0.12em] text-primary">{siteMusic.title}</p>
          <p className="truncate text-body-sm text-on-dark">
            {status === "error"
              ? "Playback unavailable — open the playlist on YouTube Music."
              : status === "loading"
                ? "Loading playlist…"
                : trackTitle}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            className="focus-ring btn-tertiary hidden sm:inline-flex"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? "Collapse" : "Expand"}
          </button>
          <button
            type="button"
            className="focus-ring inline-flex h-8 items-center rounded-md px-2 text-caption-md text-on-dark-mute hover:bg-surface-card hover:text-on-dark sm:hidden"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? "Less" : "More"}
          </button>
          <button
            type="button"
            className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-md text-on-dark-mute hover:bg-surface-card hover:text-on-dark"
            aria-label="Dismiss music player"
            onClick={dismiss}
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
