"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";

type CollapsibleContextValue = {
  collapsed: boolean;
  toggle: () => void;
};

const CollapsibleContext = createContext<CollapsibleContextValue | null>(null);

const EXPAND_EVENT = "site:expand-section";

function targetId(href: string): string {
  const hashIndex = href.indexOf("#");
  return hashIndex === -1 ? "" : href.slice(hashIndex + 1);
}

/** Re-open a collapsed section before navigating to it (router.push does not fire `hashchange`). */
export function requestSectionExpand(href: string) {
  const id = targetId(href);
  if (!id) return;
  window.dispatchEvent(new CustomEvent<string>(EXPAND_EVENT, { detail: id }));
}

export function CollapsibleSection({
  id,
  as: Tag = "section",
  className,
  labelledBy,
  children,
}: {
  id: string;
  as?: "section" | "div";
  className?: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const toggle = useCallback(() => setCollapsed((value) => !value), []);

  useEffect(() => {
    const expandIfTargeted = () => {
      if (window.location.hash === `#${id}`) setCollapsed(false);
    };
    const onAnchorClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.("a[href*='#']");
      if (anchor && targetId(anchor.getAttribute("href") ?? "") === id) setCollapsed(false);
    };
    const onExpandRequest = (event: Event) => {
      if ((event as CustomEvent<string>).detail === id) setCollapsed(false);
    };

    expandIfTargeted();
    window.addEventListener("hashchange", expandIfTargeted);
    document.addEventListener("click", onAnchorClick);
    window.addEventListener(EXPAND_EVENT, onExpandRequest);
    return () => {
      window.removeEventListener("hashchange", expandIfTargeted);
      document.removeEventListener("click", onAnchorClick);
      window.removeEventListener(EXPAND_EVENT, onExpandRequest);
    };
  }, [id]);

  const value = useMemo(() => ({ collapsed, toggle }), [collapsed, toggle]);

  return (
    <CollapsibleContext.Provider value={value}>
      <Tag id={id} aria-labelledby={labelledBy} className={className} data-collapsed={collapsed || undefined}>
        {children}
      </Tag>
    </CollapsibleContext.Provider>
  );
}

const hiddenStyle: CSSProperties = { display: "none" };

/** Hidden while the parent section is collapsed. Inline style wins over any display utility in `className`. */
export function CollapsibleContent({ className, children }: { className?: string; children: ReactNode }) {
  const context = useContext(CollapsibleContext);
  const collapsed = context?.collapsed ?? false;
  return (
    <div className={className} style={collapsed ? hiddenStyle : undefined} aria-hidden={collapsed || undefined}>
      {children}
    </div>
  );
}

export function CollapseToggle({ label }: { label: string }) {
  const context = useContext(CollapsibleContext);
  if (!context) return null;
  const { collapsed, toggle } = context;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-expanded={!collapsed}
      aria-label={`${collapsed ? "Expand" : "Collapse"} ${label}`}
      title={collapsed ? "Expand section" : "Collapse section"}
      className="focus-ring inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface-card text-on-dark-mute transition-colors hover:border-hairline-strong hover:text-on-dark"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={[
          "h-4 w-4 motion-safe:transition-transform motion-safe:duration-200",
          collapsed ? "-rotate-90" : "rotate-0",
        ].join(" ")}
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
  );
}
