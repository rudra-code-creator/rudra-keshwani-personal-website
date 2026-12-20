"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CommandPaletteTrigger } from "@/components/CommandPalette";
import { MusicPlayerBar } from "@/components/MusicPlayerBar";
import { ThemeSwitcher, ThemeSwitcherProvider } from "@/components/ThemeSwitcher";
import { contact, profile } from "@/app/content";
import { siteMusic } from "@/app/music";
import { isNavItemActive, siteNavItems } from "@/lib/nav";

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function SidebarIdentity({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex shrink-0 flex-col items-center gap-3 border-b border-hairline px-4 py-5">
      <Link href="/#profile" onClick={onNavigate} className="focus-ring rounded-full">
        <Image
          src={profile.headshotSrc}
          alt={`${profile.displayName} headshot`}
          width={112}
          height={112}
          className="h-28 w-28 rounded-full border border-hairline object-cover"
          priority
        />
      </Link>
      <div className="flex w-full items-center justify-between gap-2">
        <Link
          href="/#profile"
          onClick={onNavigate}
          className="focus-ring min-w-0 rounded-md text-heading-sm text-on-dark"
        >
          Rudra
        </Link>
        <ThemeSwitcher />
      </div>
    </div>
  );
}

/** Nav links to standalone pages that also have a teaser section on the homepage. */
const homeSectionForPage: Record<string, string> = {
  "/life-checklist": "life-checklist",
  "/pop-quiz": "pop-quiz",
  "/blog": "blog",
};

function homeSectionId(href: string): string | undefined {
  return href.startsWith("/#") ? href.slice(2) : homeSectionForPage[href];
}

/** Nav href for the homepage section nearest the top of the viewport. */
function sectionNearTop(): string | null {
  const threshold = window.innerHeight * 0.3;
  let current: string | null = null;
  for (const item of siteNavItems) {
    const id = homeSectionId(item.href);
    const element = id ? document.getElementById(id) : null;
    if (element && element.getBoundingClientRect().top <= threshold) current = item.href;
  }
  return current ?? siteNavItems[0]?.href ?? null;
}

/** Nav href for the innermost homepage section containing `target`, if any. */
function sectionContaining(target: Element | null, hrefById: Map<string, string>): string | null {
  for (let element = target; element; element = element.parentElement) {
    const href = element.id ? hrefById.get(element.id) : undefined;
    if (href) return href;
  }
  return null;
}

/**
 * Homepage section the visitor is looking at: the one under the mouse cursor, or on touch
 * devices (no hover) the one nearest the top of the viewport.
 */
function useSectionInView(enabled: boolean): string | null {
  const [href, setHref] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const hrefById = new Map<string, string>();
    for (const item of siteNavItems) {
      const id = homeSectionId(item.href);
      if (id) hrefById.set(id, item.href);
    }

    const canHover = window.matchMedia("(hover: hover)").matches;
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!canHover) {
        setHref(sectionNearTop());
        return;
      }
      const hovered = pointer ? sectionContaining(document.elementFromPoint(pointer.x, pointer.y), hrefById) : null;
      if (hovered) setHref(hovered);
      else if (!pointer) setHref(sectionNearTop());
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    };

    update();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [enabled]);

  return enabled ? href : null;
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const sectionInView = useSectionInView(pathname === "/");
  const hereHref =
    pathname === "/" ? sectionInView : siteNavItems.find((item) => isNavItemActive(pathname, item.href))?.href ?? null;
  const linkRefs = useRef(new Map<string, HTMLAnchorElement>());
  const [markerTop, setMarkerTop] = useState<number | null>(null);

  useLayoutEffect(() => {
    const link = hereHref ? linkRefs.current.get(hereHref) : undefined;
    setMarkerTop(link ? link.offsetTop + link.offsetHeight / 2 : null);
  }, [hereHref]);

  return (
    <nav className="relative flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4" aria-label="Primary">
      <p className="mb-2 px-3 text-caption-sm text-mute">
        <span aria-hidden="true">😀</span> = You are here
      </p>
      {siteNavItems.map(({ href, label }) => {
        const active = isNavItemActive(pathname, href);
        const here = href === hereHref;
        return (
          <Link
            key={href}
            href={href}
            ref={(element) => {
              if (element) linkRefs.current.set(href, element);
              else linkRefs.current.delete(href);
            }}
            onClick={onNavigate}
            className={[
              "focus-ring rounded-md py-2 pl-3 pr-9 text-body-sm-strong transition-colors",
              active
                ? "bg-surface-card text-on-dark"
                : here
                  ? "text-on-dark hover:bg-surface-card/60"
                  : "text-on-dark-mute hover:bg-surface-card/60 hover:text-on-dark",
            ].join(" ")}
            aria-current={active ? "page" : here ? "location" : undefined}
          >
            {label}
          </Link>
        );
      })}
      {markerTop !== null ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-0 text-base leading-none motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
          style={{ transform: `translateY(calc(${markerTop}px - 50%))` }}
        >
          😀
        </span>
      ) : null}
    </nav>
  );
}

function SidebarActions({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="mt-auto shrink-0 space-y-2 border-t border-hairline p-3">
      <Link
        href={contact.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className="focus-ring btn-secondary w-full"
      >
        LinkedIn
      </Link>
      <Link href={`mailto:${contact.email}`} onClick={onNavigate} className="focus-ring btn-primary w-full">
        Email
      </Link>
    </div>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelId = useId();

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, close]);

  return (
    <ThemeSwitcherProvider>
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col border-r border-hairline bg-surface lg:flex">
        <SidebarIdentity />
        <div className="shrink-0 border-b border-hairline px-3 py-3">
          <CommandPaletteTrigger />
        </div>
        <SidebarNav />
        <SidebarActions />
      </aside>

      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-hairline bg-surface/95 px-gutter backdrop-blur-sm lg:hidden">
        <button
          type="button"
          className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-md text-on-dark hover:bg-surface-card"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label="Open navigation"
          onClick={() => setOpen(true)}
        >
          <MenuIcon className="h-5 w-5" />
        </button>
        <Link href="/#profile" className="focus-ring flex items-center gap-2 rounded-md">
          <Image
            src={profile.headshotSrc}
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 rounded-full border border-hairline object-cover"
          />
          <span className="text-heading-sm text-on-dark">Rudra</span>
        </Link>
        <div className="flex items-center gap-1">
          <CommandPaletteTrigger compact />
          <ThemeSwitcher />
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Site navigation">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            aria-label="Close navigation"
            onClick={close}
          />
          <aside
            id={panelId}
            className="absolute inset-y-0 left-0 flex w-[min(100%,16rem)] flex-col border-r border-hairline bg-surface"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-hairline px-4">
              <p className="text-heading-sm text-on-dark">Menu</p>
              <button
                type="button"
                className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-md text-on-dark hover:bg-surface-card"
                aria-label="Close navigation"
                onClick={close}
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <SidebarIdentity onNavigate={close} />
            <div className="shrink-0 border-b border-hairline px-3 py-3">
              <CommandPaletteTrigger />
            </div>
            <SidebarNav onNavigate={close} />
            <SidebarActions onNavigate={close} />
          </aside>
        </div>
      ) : null}

      <div className={["lg:pl-56", siteMusic.enabled ? "pb-16" : ""].filter(Boolean).join(" ")}>
        {children}
      </div>
      <MusicPlayerBar />
    </div>
    </ThemeSwitcherProvider>
  );
}
