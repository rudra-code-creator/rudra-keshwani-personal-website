import fs from "fs";
import { getDocumentBySlug } from "@/lib/documents";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const document = getDocumentBySlug(slug);

  if (!document || !fs.existsSync(document.filePath)) {
    return new Response("Document not found", { status: 404 });
  }

  const body = fs.readFileSync(document.filePath);
  const asciiName = document.fileName.replace(/[^\x20-\x7E]/g, "_");
  const encodedName = encodeURIComponent(document.fileName);

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(body.byteLength),
      "Content-Disposition": `inline; filename="${asciiName}"; filename*=UTF-8''${encodedName}`,
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
