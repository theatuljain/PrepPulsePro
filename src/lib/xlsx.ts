import "server-only";
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";

/** One cell of a sheet. `problem` is set when Excel changed what was typed. */
export type Cell = { text: string; problem?: string };
export type SheetPicture = { row: number; col: number; bytes: Uint8Array };
/** Rows and columns count from 0, as in the file. */
export type Sheet = { name: string; rows: Map<number, Map<number, Cell>>; pictures: SheetPicture[] };

type Node = { name: string; attrs: Record<string, string>; kids: Node[]; text: string };

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = (s: string) =>
  s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, e: string) => {
    if (e[0] !== "#") return entities[e] ?? all;
    const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1));
    return code <= 0x10ffff ? String.fromCodePoint(code) : all;
  });

/** Names lose their prefix, so xdr:pic becomes pic. Enough XML for the files that spreadsheet programs write. */
function parseXml(source: string): Node {
  const root: Node = { name: "", attrs: {}, kids: [], text: "" };
  const stack = [root];
  const local = (name: string) => name.slice(name.indexOf(":") + 1);
  for (const [, close, name, attrs, self, cdata, text] of source.matchAll(
    /<(\/?)([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|<!\[CDATA\[([\s\S]*?)\]\]>|([^<]+)/g,
  )) {
    const top = stack[stack.length - 1];
    if (name === undefined) top.text += cdata ?? decode(text);
    else if (close) {
      if (stack.length > 1) stack.pop();
    } else {
      const node: Node = { name: local(name), attrs: {}, kids: [], text: "" };
      for (const [, key, a, b] of attrs.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) node.attrs[local(key)] = decode(a ?? b);
      top.kids.push(node);
      if (!self) stack.push(node);
    }
  }
  return root;
}

function all(node: Node | undefined, name: string): Node[] {
  return node ? node.kids.flatMap((k) => (k.name === name ? [k, ...all(k, name)] : all(k, name))) : [];
}
const first = (node: Node | undefined, name: string): Node | undefined => all(node, name)[0];

/** The text of a cell or shared string. Japanese reading hints (rPh) are left out. */
const textOf = (node: Node): string =>
  node.kids.map((k) => (k.name === "t" ? k.text : k.name === "rPh" ? "" : textOf(k))).join("").replace(/_x000D_/g, "");

const MAX_UNPACKED = 80 * 1024 * 1024;

export function readXlsx(bytes: Uint8Array): Sheet[] {
  let unpacked = 0;
  const files = unzipSync(bytes, {
    filter: (f) => {
      unpacked += f.originalSize;
      if (unpacked > MAX_UNPACKED) throw new Error("too large");
      return /\.(xml|rels)$/.test(f.name) || f.name.startsWith("xl/media/");
    },
  });
  const xml = (path: string) => (files[path] ? parseXml(strFromU8(files[path])) : undefined);
  /** The files that a file points to, by their id. */
  const links = (path: string) => {
    const cut = path.lastIndexOf("/") + 1;
    const dir = path.slice(0, cut);
    return new Map(
      all(xml(`${dir}_rels/${path.slice(cut)}.rels`), "Relationship").map((r) => {
        const target = r.attrs.Target ?? "";
        const parts: string[] = [];
        for (const p of (target.startsWith("/") ? target : dir + target).split("/")) {
          if (p === "..") parts.pop();
          else if (p && p !== ".") parts.push(p);
        }
        return [r.attrs.Id, { path: parts.join("/"), type: r.attrs.Type ?? "" }];
      }),
    );
  };

  const strings = (first(xml("xl/sharedStrings.xml"), "sst")?.kids ?? []).filter((k) => k.name === "si").map(textOf);

  const styles = xml("xl/styles.xml");
  const custom = new Map(all(styles, "numFmt").map((f) => [f.attrs.numFmtId, f.attrs.formatCode ?? ""]));
  const formats = (first(styles, "cellXfs")?.kids ?? []).map((x) => x.attrs.numFmtId ?? "0");

  // Pictures placed inside a cell are listed far away from it: cell, metadata, rich value, link, file.
  const metadata = xml("xl/metadata.xml");
  const richCells = (first(metadata, "valueMetadata")?.kids ?? []).map((bk) => Number(first(bk, "rc")?.attrs.v));
  const richBlocks = all(all(metadata, "futureMetadata").find((f) => f.attrs.name === "XLRICHVALUE"), "bk").map((bk) => Number(first(bk, "rvb")?.attrs.i));
  const structures = all(xml("xl/richData/rdrichvaluestructure.xml"), "s").map((s) => s.kids.findIndex((k) => k.attrs.n === "_rvRel:LocalImageIdentifier"));
  const richValues = all(xml("xl/richData/rdrichvalue.xml"), "rv").map((rv) => Number(rv.kids.filter((k) => k.name === "v")[structures[Number(rv.attrs.s)]]?.text ?? NaN));
  const richLinks = links("xl/richData/richValueRel.xml");
  const richPaths = all(xml("xl/richData/richValueRel.xml"), "rel").map((r) => richLinks.get(r.attrs.id)?.path);
  const inCell = (vm: string) => files[richPaths[richValues[richBlocks[richCells[Number(vm) - 1]]]] ?? ""];

  const numberText = (raw: string, style: string | undefined): Cell => {
    const value = Number(raw);
    if (raw.trim() === "" || Number.isNaN(value)) return { text: raw };
    const id = formats[Number(style ?? 0)] ?? "0";
    const n = Number(id);
    const code = (custom.get(id) ?? "").replace(/"[^"]*"|\[[^\]]*\]|\\./g, "");
    const plain = (x: number) => String(Number(x.toPrecision(15)));
    if ((n >= 14 && n <= 22) || (n >= 45 && n <= 47) || /[ymdhs]/i.test(code))
      return { text: plain(value), problem: "Excel turned this into a date. Format the cell as Text, then type it again." };
    if (n === 12 || n === 13 || code.includes("?/"))
      return { text: plain(value), problem: "Excel turned this into a number. Format the cell as Text, then type the fraction again." };
    if (n === 9 || n === 10 || code.includes("%")) return { text: `${plain(value * 100)}%` };
    if (n === 2) return { text: value.toFixed(2) };
    if (n === 3 || n === 4) return { text: value.toLocaleString("en-US", { minimumFractionDigits: n === 4 ? 2 : 0, maximumFractionDigits: n === 4 ? 2 : 0 }) };
    return { text: plain(value) };
  };

  const books = links("xl/workbook.xml");
  return all(xml("xl/workbook.xml"), "sheet").filter((s) => s.attrs.state !== "hidden" && s.attrs.state !== "veryHidden").flatMap((entry) => {
    const path = books.get(entry.attrs.id)?.path;
    const sheet = path && xml(path);
    if (!sheet) return [];
    const rows: Sheet["rows"] = new Map();
    const pictures: SheetPicture[] = [];
    let row = -1;
    for (const r of all(sheet, "row")) {
      row = r.attrs.r ? Number(r.attrs.r) - 1 : row + 1;
      const cells = new Map<number, Cell>();
      let col = -1;
      for (const c of r.kids.filter((k) => k.name === "c")) {
        const letters = /^[A-Z]+/.exec(c.attrs.r ?? "")?.[0];
        col = letters ? [...letters].reduce((t, l) => t * 26 + l.charCodeAt(0) - 64, 0) - 1 : col + 1;
        const picture = c.attrs.vm && inCell(c.attrs.vm);
        if (picture) {
          pictures.push({ row, col, bytes: picture });
          continue;
        }
        const value = c.kids.find((k) => k.name === "v")?.text ?? "";
        const kind = c.attrs.t ?? "n";
        const cell: Cell =
          kind === "s" ? { text: strings[Number(value)] ?? "" }
          : kind === "inlineStr" ? { text: textOf(c) }
          : kind === "e" ? { text: "", problem: `The cell shows the error ${value}.` }
          : kind === "b" ? { text: value === "1" ? "TRUE" : "FALSE" }
          : kind === "n" ? numberText(value, c.attrs.s)
          : { text: value };
        if (cell.text.trim() || cell.problem) cells.set(col, { ...cell, text: cell.text.replace(/\r\n?/g, "\n").trim() });
      }
      if (cells.size) rows.set(row, cells);
    }
    // Pictures that lie on top of the sheet belong to the cell under their top left corner.
    for (const link of links(path).values()) {
      if (!link.type.endsWith("/drawing")) continue;
      const targets = links(link.path);
      for (const anchor of first(xml(link.path), "wsDr")?.kids ?? []) {
        const from = anchor.kids.find((k) => k.name === "from");
        const file = files[targets.get(first(anchor, "blip")?.attrs.embed ?? "")?.path ?? ""];
        if (from && file) pictures.push({ row: Number(first(from, "row")?.text), col: Number(first(from, "col")?.text), bytes: file });
      }
    }
    return [{ name: entry.attrs.name ?? "", rows, pictures }];
  });
}

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** A small workbook in which every cell is text, so Excel does not turn 1/2 into a date. The first row is bold. */
export function writeXlsx(sheets: { name: string; widths: number[]; rows: string[][] }[]) {
  const letter = (i: number) => String.fromCharCode(65 + i);
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const main = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const pack = "http://schemas.openxmlformats.org/package/2006";
  const type = "application/vnd.openxmlformats-officedocument.spreadsheetml";
  const files: Record<string, string> = {
    "[Content_Types].xml": `<Types xmlns="${pack}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${type}.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${type}.worksheet+xml"/>`).join("")}</Types>`,
    "_rels/.rels": `<Relationships xmlns="${pack}/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `<workbook xmlns="${main}" xmlns:r="${rel}"><sheets>${sheets.map((s, i) => `<sheet name="${escape(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `<Relationships xmlns="${pack}/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": `<styleSheet xmlns="${main}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFE9B8"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="49" fontId="1" fillId="2" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"/></cellXfs></styleSheet>`,
  };
  sheets.forEach((s, i) => {
    files[`xl/worksheets/sheet${i + 1}.xml`] = `<worksheet xmlns="${main}"><sheetViews><sheetView workbookViewId="0"${i ? "" : ' tabSelected="1"'}><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${s.widths.map((w, c) => `<col min="${c + 1}" max="${c + 1}" width="${w}" style="1" customWidth="1"/>`).join("")}</cols><sheetData>${s.rows.map((r, y) => `<row r="${y + 1}">${r.map((v, x) => (v ? `<c r="${letter(x)}${y + 1}" s="${y ? 1 : 2}" t="inlineStr"><is><t xml:space="preserve">${escape(v)}</t></is></c>` : "")).join("")}</row>`).join("")}</sheetData></worksheet>`;
  });
  return zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(head + v)])));
}

/** A CSV file as a sheet. CSV cannot hold pictures. */
export function readCsv(bytes: Uint8Array): Sheet {
  const source = new TextDecoder("utf-8").decode(bytes);
  const line = source.slice(0, source.search(/[\r\n]|$/));
  const comma = [",", ";", "\t"].toSorted((a, b) => line.split(b).length - line.split(a).length)[0];
  const rows: Sheet["rows"] = new Map();
  let row = 0;
  let col = 0;
  let value = "";
  let quoted = false;
  const end = () => {
    const text = value.replace(/\r\n?/g, "\n").trim();
    if (text) {
      if (!rows.has(row)) rows.set(row, new Map());
      rows.get(row)!.set(col, { text });
    }
    col++;
    value = "";
  };
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quoted) {
      if (c !== '"') value += c;
      else if (source[i + 1] === '"') value += source[++i];
      else quoted = false;
    } else if (c === '"' && !value.trim()) {
      quoted = true;
      value = "";
    } else if (c === comma) end();
    else if (c === "\n" || (c === "\r" && source[i + 1] !== "\n")) {
      end();
      row++;
      col = 0;
    } else value += c;
  }
  end();
  return { name: "CSV", rows, pictures: [] };
}
