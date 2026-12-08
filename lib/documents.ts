import fs from "fs";
import path from "path";

const DOCUMENTS_DIR = path.join(process.cwd(), "public", "documents");

export type HubDocumentLink = {
  href: string;
  label: string;
};

/** Client-safe document card fields (no filesystem paths). */
export type HubDocument = {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  /** Public URL to the static PDF under /documents/<slug>/… */
  href: string;
  /** Filename only, used for Content-Disposition. */
  fileName: string;
  order: number;
  /** When false, the document is omitted from the public hub. */
  visible: boolean;
  /** Optional external reference (e.g. a program or application page). */
  link: HubDocumentLink | null;
};

/** Server-only extension used by the /d/[slug] route. */
export type HubDocumentFile = HubDocument & {
  /** Absolute filesystem path to the PDF. */
  filePath: string;
};

type DocumentMeta = {
  title?: unknown;
  eyebrow?: unknown;
  description?: unknown;
  order?: unknown;
  /** Defaults to true when omitted. Set false to hide from the hub. */
  visible?: unknown;
  link?: unknown;
};

function isDocumentDir(name: string): boolean {
  if (name.startsWith(".") || name.toLowerCase() === "readme.md") return false;
  const full = path.join(DOCUMENTS_DIR, name);
  return fs.existsSync(full) && fs.statSync(full).isDirectory();
}

function findPdf(dirPath: string): string | null {
  const files = fs.readdirSync(dirPath).filter((name) => name.toLowerCase().endsWith(".pdf"));
  if (files.length === 0) return null;
  if (files.length > 1) {
    throw new Error(
      `Document folder "${path.basename(dirPath)}" has ${files.length} PDFs; keep exactly one.`,
    );
  }
  return files[0];
}

function readLink(raw: unknown): HubDocumentLink | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as { href?: unknown; label?: unknown };
  const href = typeof candidate.href === "string" ? candidate.href.trim() : "";
  const label = typeof candidate.label === "string" ? candidate.label.trim() : "";
  if (!href || !label) return null;
  return { href, label };
}

function readDocument(slug: string): HubDocumentFile {
  const dirPath = path.join(DOCUMENTS_DIR, slug);
  const metaPath = path.join(dirPath, "meta.json");
  if (!fs.existsSync(metaPath)) {
    throw new Error(`Missing meta.json in public/documents/${slug}/`);
  }

  const pdfName = findPdf(dirPath);
  if (!pdfName) {
    throw new Error(`No PDF found in public/documents/${slug}/`);
  }

  const raw = JSON.parse(fs.readFileSync(metaPath, "utf8")) as DocumentMeta;
  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (!title) {
    throw new Error(`Missing title in public/documents/${slug}/meta.json`);
  }

  const eyebrow = typeof raw.eyebrow === "string" ? raw.eyebrow.trim() : "";
  const description = typeof raw.description === "string" ? raw.description.trim() : "";
  const order = typeof raw.order === "number" && Number.isFinite(raw.order) ? raw.order : 0;
  const visible = raw.visible === false ? false : true;
  const link = readLink(raw.link);

  return {
    slug,
    title,
    eyebrow,
    description,
    href: `/documents/${slug}/${pdfName}`,
    filePath: path.join(dirPath, pdfName),
    fileName: pdfName,
    order,
    visible,
    link,
  };
}

function toClientDocument({ filePath: _filePath, ...document }: HubDocumentFile): HubDocument {
  return document;
}

export type GetDocumentsOptions = {
  /** Include documents with `"visible": false`. Defaults to false. */
  includeHidden?: boolean;
};

export function getDocuments(options: GetDocumentsOptions = {}): HubDocument[] {
  if (!fs.existsSync(DOCUMENTS_DIR)) return [];

  const includeHidden = options.includeHidden === true;

  return fs
    .readdirSync(DOCUMENTS_DIR)
    .filter(isDocumentDir)
    .map(readDocument)
    .filter((doc) => includeHidden || doc.visible)
    .map(toClientDocument)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

export function getDocumentSlugs(options: GetDocumentsOptions = {}): string[] {
  return getDocuments(options).map((doc) => doc.slug);
}

export function getDocumentBySlug(slug: string): HubDocumentFile | null {
  const dirPath = path.join(DOCUMENTS_DIR, slug);
  if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) return null;
  return readDocument(slug);
}
