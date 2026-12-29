import "server-only";
import { createHash } from "node:crypto";
import { Binary } from "mongodb";
import sharp from "sharp";
import type { Picture } from "@/types";
import { tables } from "./store";

const MAX_SIDE = 1400;
/** Files up to this size are kept exactly as they are. */
const KEEP = 60 * 1024;

const types: Record<string, string> = { png: "image/png", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif" };

/** Saves one picture. Large ones are made smaller first. Returns null when the file is not a picture that browsers can show. */
export async function savePicture(paper: string, bytes: Uint8Array): Promise<Picture | null> {
  try {
    const source = sharp(bytes, { limitInputPixels: 60_000_000 });
    const { format, width, height, orientation = 1 } = await source.metadata();
    let type = types[format];
    if (!type) return null;
    let data = Buffer.from(bytes);
    let [w, h] = [width, height];
    if (bytes.length > KEEP || Math.max(w, h) > MAX_SIDE || orientation > 1) {
      const small = await source.rotate().resize(MAX_SIDE, MAX_SIDE, { fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer({ resolveWithObject: true });
      data = small.data;
      type = "image/webp";
      [w, h] = [small.info.width, small.info.height];
    }
    const id = `${paper}-${createHash("sha256").update(data).digest("hex").slice(0, 24)}`;
    await tables.images().updateOne({ _id: id }, { $set: { paper, type, data: new Binary(data) } }, { upsert: true });
    return { id, w, h };
  } catch (error) {
    // A broken picture is the admin's to correct. A database problem is not.
    if (error instanceof Error && error.name.startsWith("Mongo")) throw error;
    return null;
  }
}
