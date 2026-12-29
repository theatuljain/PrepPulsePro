import { tables } from "@/lib/store";

/** A picture of a question. Its id changes with the picture, so it can be kept forever. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const picture = await tables.images().findOne({ _id: (await params).id });
  if (!picture) return new Response("This picture is no longer available.", { status: 404 });
  return new Response(new Uint8Array(picture.data.buffer), {
    headers: {
      "Content-Type": picture.type,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
