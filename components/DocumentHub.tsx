"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { HubDocument } from "@/lib/documents";

const DOCUMENT_HUB_PREVIEW_COUNT = 6;
const DOCUMENT_HUB_PEEK_COUNT = 3;

function ExpandIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
      <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M21 16v5h-5" />
      <path d="m3 8 6-5M21 8l-6-5M3 16l6 5M21 16l-6 5" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
      <rect x="9" y="9" width="11" height="11" rx="1.5" />
      <path d="M5 15V5.5A1.5 1.5 0 0 1 6.5 4H15" />
    </svg>
  );
}

function absoluteUrl(path: string): string {
  if (typeof window === "undefined") return path;
  return new URL(path, window.location.origin).toString();
}

function formLink(slug: string): string {
  return absoluteUrl(`/d/${slug}`);
}

function expandLink(slug: string): string {
  return absoluteUrl(`/?doc=${encodeURIComponent(slug)}#resume`);
}

function CopyLinkButton({
  label,
  href,
  className,
}: {
  label: string;
  href: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }, [href]);

  return (
    <button type="button" onClick={onCopy} className={className ?? "focus-ring install-btn gap-2"}>
      <CopyIcon />
      {copied ? "Copied" : label}
    </button>
  );
}

function DocumentCard({
  hubDocument,
  onExpand,
}: {
  hubDocument: HubDocument;
  onExpand: (document: HubDocument) => void;
}) {
  return (
    <article className="overflow-hidden rounded-md border border-hairline bg-surface-elevated">
      <div className="border-b border-hairline px-4 py-4">
        <p className="text-caption-sm uppercase tracking-[0.12em] text-primary">{hubDocument.eyebrow}</p>
        <h3 className="mt-1 text-heading-sm text-on-dark">{hubDocument.title}</h3>
        <p className="mt-2 min-h-12 text-caption-md text-mute">{hubDocument.description}</p>
        {hubDocument.link ? (
          <a
            href={hubDocument.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex text-caption-md text-primary underline-offset-2 hover:underline"
          >
            {hubDocument.link.label}
          </a>
        ) : null}
      </div>

      <div className="relative h-96 bg-canvas">
        <iframe
          src={`${hubDocument.href}#view=FitH`}
          title={`${hubDocument.title} inline preview`}
          className="h-full w-full bg-canvas"
          loading="lazy"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-hairline px-4 py-3">
        <button type="button" onClick={() => onExpand(hubDocument)} className="focus-ring btn-primary gap-2">
          <ExpandIcon />
          Expand
        </button>
        <a href={hubDocument.href} download className="focus-ring install-btn">
          Download
        </a>
        <CopyLinkButton label="Copy form link" href={formLink(hubDocument.slug)} />
        <CopyLinkButton label="Copy expand link" href={expandLink(hubDocument.slug)} />
      </div>
    </article>
  );
}

function DocumentGrid({
  documents,
  onExpand,
}: {
  documents: HubDocument[];
  onExpand: (document: HubDocument) => void;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {documents.map((hubDocument) => (
        <DocumentCard key={hubDocument.slug} hubDocument={hubDocument} onExpand={onExpand} />
      ))}
    </div>
  );
}

export function DocumentHub({ documents }: { documents: HubDocument[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [activeDocument, setActiveDocument] = useState<HubDocument | null>(null);
  const [expanded, setExpanded] = useState(false);

  const needsToggle = documents.length > DOCUMENT_HUB_PREVIEW_COUNT;
  const previewDocuments = documents.slice(0, DOCUMENT_HUB_PREVIEW_COUNT);
  const peekDocuments = documents.slice(
    DOCUMENT_HUB_PREVIEW_COUNT,
    DOCUMENT_HUB_PREVIEW_COUNT + DOCUMENT_HUB_PEEK_COUNT,
  );
  const remaining = documents.length - DOCUMENT_HUB_PREVIEW_COUNT;

  const clearDocParam = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (!params.has("doc")) {
      setActiveDocument(null);
      return;
    }
    params.delete("doc");
    const query = params.toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}#resume`, { scroll: false });
    setActiveDocument(null);
  }, [pathname, router, searchParams]);

  const openDocument = useCallback(
    (hubDocument: HubDocument, syncUrl: boolean) => {
      setActiveDocument(hubDocument);
      if (!syncUrl) return;
      const params = new URLSearchParams(searchParams.toString());
      params.set("doc", hubDocument.slug);
      router.replace(`${pathname}?${params.toString()}#resume`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    const slug = searchParams.get("doc");
    if (!slug) {
      setActiveDocument(null);
      return;
    }
    const matchIndex = documents.findIndex((hubDocument) => hubDocument.slug === slug);
    const match = matchIndex >= 0 ? documents[matchIndex] : null;
    setActiveDocument(match);
    if (match) {
      if (matchIndex >= DOCUMENT_HUB_PREVIEW_COUNT) {
        setExpanded(true);
      }
      document.getElementById("resume")?.scrollIntoView({ block: "start" });
    }
  }, [documents, searchParams]);

  useEffect(() => {
    if (!activeDocument) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") clearDocParam();
    };

    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeDocument, clearDocParam]);

  if (documents.length === 0) {
    return <p className="mt-6 text-body-sm text-mute">No documents yet.</p>;
  }

  return (
    <>
      <div className="mt-6">
        {expanded || !needsToggle ? (
          <>
            <DocumentGrid documents={documents} onExpand={(hubDocument) => openDocument(hubDocument, true)} />
            {needsToggle ? (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  className="focus-ring btn-primary"
                  aria-expanded={true}
                  onClick={() => setExpanded(false)}
                >
                  Show fewer items
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <DocumentGrid
              documents={previewDocuments}
              onExpand={(hubDocument) => openDocument(hubDocument, true)}
            />

            {peekDocuments.length > 0 ? (
              <div className="relative mt-4">
                <div
                  className="pointer-events-none grid max-h-[20rem] gap-4 overflow-hidden opacity-70 sm:max-h-[22rem] lg:grid-cols-3"
                  aria-hidden
                >
                  {peekDocuments.map((hubDocument) => (
                    <DocumentCard
                      key={hubDocument.slug}
                      hubDocument={hubDocument}
                      onExpand={() => undefined}
                    />
                  ))}
                </div>
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface via-surface/75 to-transparent"
                  aria-hidden
                />
                <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center sm:bottom-5">
                  <button
                    type="button"
                    className="focus-ring btn-primary shadow-[0_8px_24px_rgb(var(--color-canvas)/0.55)]"
                    aria-expanded={false}
                    onClick={() => setExpanded(true)}
                  >
                    Show more items · {remaining} more
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>

      {activeDocument ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="document-viewer-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-canvas/90 p-3 backdrop-blur-sm sm:p-6"
        >
          <div className="flex h-full max-h-[92dvh] w-full max-w-7xl flex-col overflow-hidden rounded-md border border-hairline-strong bg-surface shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3 sm:px-5">
              <div>
                <p className="text-caption-sm uppercase tracking-[0.12em] text-primary">{activeDocument.eyebrow}</p>
                <h3 id="document-viewer-title" className="text-heading-sm text-on-dark">
                  {activeDocument.title}
                </h3>
                {activeDocument.link ? (
                  <a
                    href={activeDocument.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex text-caption-md text-primary underline-offset-2 hover:underline"
                  >
                    {activeDocument.link.label}
                  </a>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <CopyLinkButton label="Copy form link" href={formLink(activeDocument.slug)} />
                <CopyLinkButton label="Copy expand link" href={expandLink(activeDocument.slug)} />
                <a href={activeDocument.href} download className="focus-ring install-btn">
                  Download
                </a>
                <button type="button" onClick={clearDocParam} className="focus-ring btn-tertiary">
                  Close <span aria-hidden="true">×</span>
                </button>
              </div>
            </div>
            <iframe
              src={`${activeDocument.href}#view=FitH`}
              title={`${activeDocument.title} full-screen preview`}
              className="min-h-0 flex-1 bg-canvas"
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
