import { promises as fs } from "node:fs";
import type { NextRequest } from "next/server";
import { affairFile } from "@/lib/affairs";
import { readDb } from "@/lib/store";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const affair = (await readDb()).affairs?.find((a) => a.id === id);
  const bytes = affair && (await fs.readFile(affairFile(affair.id)).catch(() => null));
  if (!affair || !bytes) return new Response("This file is no longer available.", { status: 404 });
  const how = request.nextUrl.searchParams.has("download") ? "attachment" : "inline";
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${how}; filename="current-affairs-${affair.month}.pdf"; filename*=UTF-8''${encodeURIComponent(affair.title)}.pdf`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-cache",
    },
  });
}
