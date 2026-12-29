import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/** PDFs stay on this computer until the site has online file storage. Set DATA_DIR to use another folder. */
const dataDir = process.env.DATA_DIR ?? path.join(process.cwd(), "data");

/** The PDF of one upload. Ids are made by the server, never taken from an address. */
export const affairFile = (id: string) => path.join(dataDir, "affairs", `${id}.pdf`);

export async function saveAffairFile(id: string, bytes: Uint8Array) {
  await fs.mkdir(path.dirname(affairFile(id)), { recursive: true });
  await fs.writeFile(affairFile(id), bytes);
}

export const removeAffairFile = (id: string) => fs.rm(affairFile(id), { force: true });
