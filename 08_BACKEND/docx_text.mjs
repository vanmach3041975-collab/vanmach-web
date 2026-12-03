import zlib from 'node:zlib';

const bad = (message = 'Tệp Word không hợp lệ hoặc quá lớn.') => {
  throw Object.assign(new Error(message), { status: 400 });
};

export const maxArchive = 3 * 1024 * 1024;
export const maxXml = 4 * 1024 * 1024;
export const maxTextBytes = 80 * 1024;

const win1252Decoder = new TextDecoder('windows-1252');
const win1258Decoder = new TextDecoder('windows-1258');

const OLE_MAGIC_HEX = 'd0cf11e0a1b11ae1';
const OLE_SYSTEM_NAMES = new Set([
  'root entry',
  'worddocument',
  '1table',
  '0table',
  'data',
  'compobj',
  'objectpool',
  'summaryinformation',
  'documentsummaryinformation',
  'macros',
  'vba',
]);

function decodeEntities(value) {
  return value.replace(/&(#(?:x[0-9a-f]+|[0-9]+)|amp|lt|gt|quot|apos|nbsp);/gi, (whole, entity) => {
    if (entity[0] === '#') {
      const hex = entity[1]?.toLowerCase() === 'x';
      const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
      return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
        ? String.fromCodePoint(code)
        : '';
    }
    return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }[entity.toLowerCase()] ?? whole;
  });
}

function finalizeExtractedText(raw, emptyMsg = 'Tệp Word không có nội dung văn bản đọc được.') {
  const normalized = String(raw ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]+/g, ' ')
    .split('\n')
    .map((line) => line.replace(/^[ ]+|[ ]+$/g, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const byteLen = Buffer.byteLength(normalized, 'utf8');
  if (!normalized || byteLen < 4) bad(emptyMsg);
  if (byteLen > maxTextBytes) {
    bad('Nội dung văn bản trong tệp Word vượt quá giới hạn an toàn (tối đa 80 KB chữ).');
  }
  return normalized;
}

const XML_SKIP_TAGS = new Set(['instrtext', 'del', 'deltext', 'fallback', 'bindata']);

function parseWordXml(source, { isNotes = false } = {}) {
  const tagRe = /<(\/?)(?:([a-zA-Z0-9_]+):)?([a-zA-Z0-9_]+)((?:\s[^<>]*?)?)(\/?)>/g;
  const out = [];
  let inText = false;
  let textStart = 0;
  let skipDepth = 0;
  let noteSkipDepth = 0;
  const rowStack = [];
  let bodyParaParts = [];

  const cleanInline = (s) =>
    decodeEntities(s)
      .replace(/\r\n?/g, '\n')
      .replace(/\u00a0/g, ' ')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]+/g, ' ');

  const pushToken = (tok) => {
    const topRow = rowStack.at(-1);
    if (topRow && topRow.currentCell !== null) {
      topRow.currentCell.push(tok);
    } else {
      bodyParaParts.push(tok);
    }
  };

  const formatParagraphParts = (parts) => {
    if (!parts.length) return '';
    const raw = parts.join('');
    const lines = raw.split('\n').map((l) => l.replace(/^[ ]+|[ ]+$/g, ''));
    // Keep intentional <w:br/> line breaks while stripping empty outer edges.
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines.at(-1).trim()) lines.pop();
    return lines.join('\n');
  };

  const flushBodyPara = ({ preserveBlank = false } = {}) => {
    const formatted = formatParagraphParts(bodyParaParts);
    bodyParaParts = [];
    if (formatted) {
      out.push(formatted);
    } else if (preserveBlank && out.length > 0 && out.at(-1) !== '') {
      // Preserve intentional empty <w:p/> spacing (e.g., stanza breaks in poetry) without adding blanks between table rows.
      out.push('');
    }
  };

  for (const match of source.matchAll(tagRe)) {
    const isClose = match[1] === '/';
    const local = match[3].toLowerCase();
    const attrs = match[4] || '';
    const isSelfClosing = match[5] === '/';

    if (inText && isClose && local === 't') {
      if (skipDepth === 0 && noteSkipDepth === 0) {
        pushToken(cleanInline(source.slice(textStart, match.index)));
      }
      inText = false;
      continue;
    }

    if (isNotes && (local === 'footnote' || local === 'endnote')) {
      if (!isClose && !isSelfClosing) {
        if (/\b(?:[a-zA-Z0-9_]+:)?type\s*=\s*["'](?:separator|continuationSeparator)["']/i.test(attrs)) {
          noteSkipDepth++;
        } else if (noteSkipDepth > 0) {
          noteSkipDepth++;
        }
      } else if (isClose && noteSkipDepth > 0) {
        noteSkipDepth--;
      }
      continue;
    }

    if (XML_SKIP_TAGS.has(local)) {
      if (!isClose && !isSelfClosing) skipDepth++;
      else if (isClose && skipDepth > 0) skipDepth--;
      continue;
    }

    if (skipDepth > 0 || noteSkipDepth > 0) continue;

    if (local === 't') {
      if (!isClose && !isSelfClosing) {
        inText = true;
        textStart = match.index + match[0].length;
      }
      continue;
    }

    if (local === 'br' || local === 'cr') {
      if (!isClose) pushToken('\n');
      continue;
    }

    if (local === 'tab' || local === 'ptab') {
      if (!isClose) pushToken('\t');
      continue;
    }

    if (local === 'nobreakhyphen') {
      if (!isClose) pushToken('-');
      continue;
    }

    if (local === 'tbl' && !isClose && !isSelfClosing && rowStack.length === 0) {
      flushBodyPara();
      continue;
    }

    if (local === 'tr') {
      if (!isClose && !isSelfClosing) {
        if (rowStack.length === 0) flushBodyPara();
        rowStack.push({ cells: [], currentCell: null, cellParas: [] });
      } else if (isClose && rowStack.length > 0) {
        const row = rowStack.pop();
        if (row.currentCell !== null) {
          const leftover = formatParagraphParts(row.currentCell);
          if (leftover) row.cellParas.push(leftover);
          row.cells.push(row.cellParas.join('\n'));
        }
        if (row.cells.some((c) => c.trim())) {
          const line = row.cells.length === 1 ? row.cells[0] : row.cells.join(' | ');
          const parentRow = rowStack.at(-1);
          if (parentRow && parentRow.currentCell !== null) {
            parentRow.currentCell.push((parentRow.currentCell.length ? '\n' : '') + line);
          } else {
            out.push(line);
          }
        }
      }
      continue;
    }

    if (local === 'tc' && rowStack.length > 0) {
      const topRow = rowStack.at(-1);
      if (!isClose && isSelfClosing) {
        topRow.cells.push('');
      } else if (!isClose) {
        topRow.currentCell = [];
        topRow.cellParas = [];
      } else if (isClose && topRow.currentCell !== null) {
        const leftover = formatParagraphParts(topRow.currentCell);
        if (leftover) topRow.cellParas.push(leftover);
        topRow.cells.push(topRow.cellParas.join('\n'));
        topRow.currentCell = null;
        topRow.cellParas = [];
      }
      continue;
    }

    if (local === 'p') {
      const topRow = rowStack.at(-1);
      if (topRow && topRow.currentCell !== null) {
        if (isClose || isSelfClosing) {
          const para = formatParagraphParts(topRow.currentCell);
          topRow.currentCell = [];
          if (para) topRow.cellParas.push(para);
        }
      } else if (isClose || isSelfClosing) {
        flushBodyPara({ preserveBlank: true });
      }
    }
  }

  flushBodyPara();
  while (out.length && out.at(-1) === '') out.pop();
  return out.join('\n');
}

function inflateZipEntry(bytes, eocd, target) {
  if (!target || target.flags & 1 || ![0, 8].includes(target.method)) bad();
  if (target.compressed > maxArchive || target.inflated > maxXml) bad();
  // Decompression-bomb guard: reject extreme compression ratios before inflating.
  if (target.compressed > 0 && target.inflated > 64 * 1024 && target.inflated / target.compressed > 80) {
    bad('Tệp Word có tỉ lệ nén bất thường hoặc quá lớn.');
  }
  if (target.inflated === 0) return Buffer.alloc(0);
  if (target.method === 8 && target.compressed === 0) bad();

  const local = target.local;
  if (local + 30 > eocd || bytes.readUInt32LE(local) !== 0x04034b50) bad();
  const localFlags = bytes.readUInt16LE(local + 6);
  const localMethod = bytes.readUInt16LE(local + 8);
  if (localFlags & 1 || localMethod !== target.method) bad();

  // Note: When bit 3 (0x08, data descriptor) is set, local header sizes (+18/+22) are 0
  // and authoritative sizes live in the Central Directory (`target.compressed` / `target.inflated`).
  const start = local + 30 + bytes.readUInt16LE(local + 26) + bytes.readUInt16LE(local + 28);
  if (start + target.compressed > eocd) bad();

  let xml;
  try {
    const slice = bytes.subarray(start, start + target.compressed);
    xml = target.method === 8 ? zlib.inflateRawSync(slice, { maxOutputLength: maxXml }) : slice;
  } catch {
    bad();
  }
  if (xml.length !== target.inflated) bad();
  return xml;
}

// Read only central-directory XML text entries for the main document and optional notes.
// Never unpack arbitrary paths or embedded media, and bound both compressed and inflated data.
export function extractDocxText(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length < 22 || bytes.length > maxArchive) bad();
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (bytes.readUInt32LE(i) === 0x06054b50 && i + 22 + bytes.readUInt16LE(i + 20) === bytes.length) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0 || bytes.readUInt16LE(eocd + 4) !== 0 || bytes.readUInt16LE(eocd + 6) !== 0) bad();
  const count = bytes.readUInt16LE(eocd + 10);
  const centralSize = bytes.readUInt32LE(eocd + 12);
  let offset = bytes.readUInt32LE(eocd + 16);
  if (count > 4096 || offset + centralSize !== eocd) bad();

  let docEntry = null;
  let doc2Entry = null;
  let footnotesEntry = null;
  let endnotesEntry = null;

  for (let i = 0; i < count; i++) {
    if (offset + 46 > eocd || bytes.readUInt32LE(offset) !== 0x02014b50) bad();
    const nameLength = bytes.readUInt16LE(offset + 28);
    const extraLength = bytes.readUInt16LE(offset + 30);
    const commentLength = bytes.readUInt16LE(offset + 32);
    const next = offset + 46 + nameLength + extraLength + commentLength;
    if (next > eocd) bad();
    const rawName = bytes.toString('utf8', offset + 46, offset + 46 + nameLength);
    const normName = rawName.replace(/\\/g, '/').toLowerCase();
    const entry = {
      flags: bytes.readUInt16LE(offset + 8),
      method: bytes.readUInt16LE(offset + 10),
      crc: bytes.readUInt32LE(offset + 16),
      compressed: bytes.readUInt32LE(offset + 20),
      inflated: bytes.readUInt32LE(offset + 24),
      local: bytes.readUInt32LE(offset + 42),
    };
    if (normName === 'word/document.xml') {
      if (docEntry) bad();
      docEntry = entry;
    } else if (normName === 'word/document2.xml') {
      if (!doc2Entry) doc2Entry = entry;
    } else if (normName === 'word/footnotes.xml') {
      if (!footnotesEntry) footnotesEntry = entry;
    } else if (normName === 'word/endnotes.xml') {
      if (!endnotesEntry) endnotesEntry = entry;
    }
    offset = next;
  }

  const target = docEntry ?? doc2Entry;
  if (offset !== eocd || !target || target.inflated === 0) bad();

  const mainXml = inflateZipEntry(bytes, eocd, target);
  if (!mainXml.toString('utf8', 0, 2048).toLowerCase().includes('document')) bad();

  const sections = [parseWordXml(mainXml.toString('utf8'))];

  for (const noteEntry of [footnotesEntry, endnotesEntry]) {
    if (!noteEntry || noteEntry.inflated === 0) continue;
    const noteXml = inflateZipEntry(bytes, eocd, noteEntry);
    const header = noteXml.toString('utf8', 0, 2048).toLowerCase();
    if (!header.includes('footnotes') && !header.includes('endnotes')) continue;
    const noteText = parseWordXml(noteXml.toString('utf8'), { isNotes: true }).trim();
    if (noteText) sections.push(noteText);
  }

  return finalizeExtractedText(sections.filter(Boolean).join('\n'));
}

const RTF_SKIP_DESTINATIONS = new Set([
  'fonttbl',
  'colortbl',
  'stylesheet',
  'info',
  'pict',
  'object',
  'objdata',
  'shpinst',
  'fldinst',
  'header',
  'footer',
  'headerl',
  'headerr',
  'headerf',
  'footerl',
  'footerr',
  'footerf',
  'ftnsep',
  'ftnsepc',
  'aftnsep',
  'aftnsepc',
  'themedata',
  'colorschememapping',
  'latentstyles',
  'datastore',
  'xmlopen',
]);

export function extractRtfText(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length < 6 || bytes.length > maxArchive) {
    bad('Tệp RTF không hợp lệ hoặc vượt quá giới hạn 3 MB.');
  }
  let src = bytes.toString('latin1');
  if (src.startsWith('\xef\xbb\xbf')) src = src.slice(3);
  src = src.trimStart();
  if (!src.startsWith('{\\rtf')) {
    bad('Tệp RTF không đúng định dạng chuẩn.');
  }

  // Detect \ansicpg1258 (Vietnamese Windows codepage) vs default Windows-1252.
  const cpgMatch = src.slice(0, 512).match(/\\ansicpg(\d+)/);
  const decoder = cpgMatch && cpgMatch[1] === '1258' ? win1258Decoder : win1252Decoder;

  const out = [];
  const hexByteBuf = [];
  const flushHexBytes = () => {
    if (!hexByteBuf.length) return;
    const raw = Uint8Array.from(hexByteBuf);
    hexByteBuf.length = 0;
    // If valid UTF-8 multibyte sequence was written via \'hh escapes, decode UTF-8; otherwise codepage.
    try {
      out.push(new TextDecoder('utf-8', { fatal: true }).decode(raw));
    } catch {
      out.push(decoder.decode(raw));
    }
  };

  const stack = [];
  let uc = 1;
  let ignore = false;
  let justOpenedGroup = false;
  const len = src.length;
  let i = 0;

  while (i < len) {
    const ch = src[i];
    if (ch === '{') {
      flushHexBytes();
      stack.push({ uc, ignore });
      justOpenedGroup = true;
      i++;
      continue;
    }
    if (ch === '}') {
      flushHexBytes();
      const prev = stack.pop();
      if (prev) {
        uc = prev.uc;
        ignore = prev.ignore;
      }
      justOpenedGroup = false;
      i++;
      continue;
    }
    if (ch === '\r' || ch === '\n') {
      i++;
      continue;
    }
    if (ch === '\\') {
      const next = src[i + 1];
      if (next === undefined) break;

      if (next === '*') {
        flushHexBytes();
        if (justOpenedGroup) ignore = true;
        justOpenedGroup = false;
        i += 2;
        continue;
      }
      if (next === "'" && i + 3 < len) {
        const hex = src.slice(i + 2, i + 4);
        if (/^[0-9a-fA-F]{2}$/.test(hex)) {
          if (!ignore) hexByteBuf.push(Number.parseInt(hex, 16));
          justOpenedGroup = false;
          i += 4;
          continue;
        }
      }
      if (next === '\\' || next === '{' || next === '}') {
        flushHexBytes();
        if (!ignore) out.push(next);
        justOpenedGroup = false;
        i += 2;
        continue;
      }
      if (next === '~') {
        flushHexBytes();
        if (!ignore) out.push(' ');
        justOpenedGroup = false;
        i += 2;
        continue;
      }
      if (next === '_') {
        flushHexBytes();
        if (!ignore) out.push('-');
        justOpenedGroup = false;
        i += 2;
        continue;
      }
      if (next === '\n' || next === '\r') {
        flushHexBytes();
        if (!ignore) out.push('\n');
        justOpenedGroup = false;
        i += 2;
        continue;
      }

      // Parse control word: \[a-zA-Z]+(-?\d+)?[ ]?
      let j = i + 1;
      while (j < len && ((src[j] >= 'a' && src[j] <= 'z') || (src[j] >= 'A' && src[j] <= 'Z'))) j++;
      if (j === i + 1) {
        justOpenedGroup = false;
        i += 2;
        continue;
      }
      const word = src.slice(i + 1, j).toLowerCase();
      let numStart = j;
      if (src[j] === '-') j++;
      while (j < len && src[j] >= '0' && src[j] <= '9') j++;
      const numStr = j > numStart && src.slice(numStart, j) !== '-' ? src.slice(numStart, j) : null;
      if (src[j] === ' ') j++;

      if (justOpenedGroup && RTF_SKIP_DESTINATIONS.has(word)) {
        flushHexBytes();
        ignore = true;
        justOpenedGroup = false;
        i = j;
        continue;
      }
      justOpenedGroup = false;

      if (word === 'uc' && numStr !== null) {
        uc = Math.max(0, Math.min(16, Number.parseInt(numStr, 10)));
        i = j;
        continue;
      }

      if (word === 'u' && numStr !== null) {
        flushHexBytes();
        let code = Number.parseInt(numStr, 10);
        if (code < 0) code += 65536;
        if (!ignore && code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)) {
          out.push(String.fromCodePoint(code));
        }
        // Skip `uc` ANSI fallback units (either \'hh escape or single literal char).
        let skip = uc;
        while (skip > 0 && j < len) {
          if (src[j] === '{' || src[j] === '}') break;
          if (src[j] === '\\' && src[j + 1] === "'" && j + 3 < len && /^[0-9a-fA-F]{2}$/.test(src.slice(j + 2, j + 4))) {
            j += 4;
          } else if (src[j] === '\\') {
            break;
          } else {
            j += 1;
          }
          skip--;
        }
        i = j;
        continue;
      }

      if (!ignore) {
        flushHexBytes();
        switch (word) {
          case 'par':
          case 'line':
          case 'sect':
          case 'page':
            out.push('\n');
            break;
          case 'row':
          case 'nestrow':
            // Trim trailing cell separator right before row break.
            if (out.length && out.at(-1) === ' | ') out.pop();
            out.push('\n');
            break;
          case 'cell':
          case 'nestcell':
            out.push(' | ');
            break;
          case 'tab':
            out.push('\t');
            break;
          case 'emdash':
            out.push('—');
            break;
          case 'endash':
            out.push('–');
            break;
          case 'lquote':
            out.push('‘');
            break;
          case 'rquote':
            out.push('’');
            break;
          case 'ldblquote':
            out.push('“');
            break;
          case 'rdblquote':
            out.push('”');
            break;
          case 'bullet':
            out.push('•');
            break;
          default:
            break;
        }
      }
      i = j;
      continue;
    }

    justOpenedGroup = false;
    if (!ignore) {
      flushHexBytes();
      out.push(ch);
    }
    i++;
  }

  flushHexBytes();
  const joined = out
    .join('')
    .replace(/(?: \| )+\n/g, '\n')
    .replace(/(?: \| )+$/g, '');
  return finalizeExtractedText(joined, 'Tệp RTF không có nội dung văn bản đọc được.');
}

function formatDocStreamChars(raw) {
  // Remove MS-DOC field instructions (\x13 ... \x14) while keeping visible field result (...\x15).
  let s = raw.replace(/\x13[\s\S]*?\x14/g, '');
  s = s.replace(/[\x13\x14\x15\x01\x08\x02]/g, '');
  // In MS-DOC tables, each cell ends with \x07 and the row ends with an extra \x07 (\r?\x07\x07).
  s = s.replace(/\r?\x07\x07/g, '\n');
  s = s.replace(/\x07[ \t]*\r/g, '\n');
  s = s.replace(/\x07/g, ' | ');
  s = s.replace(/[\r\x0b\x0c]/g, '\n');
  s = s.replace(/(?: \| )+\n/g, '\n');
  return s;
}

function parseOleStreams(bytes) {
  if (bytes.length < 512) return null;
  const sectorShift = bytes.readUInt16LE(30);
  const miniShift = bytes.readUInt16LE(32);
  if ((sectorShift !== 9 && sectorShift !== 12) || miniShift !== 6) return null;
  const sectorSize = 1 << sectorShift;
  const maxSectors = Math.floor((bytes.length - 512) / sectorSize);
  if (maxSectors < 1) return null;

  const difat = [];
  for (let i = 0; i < 109; i++) {
    const sec = bytes.readUInt32LE(76 + i * 4);
    if (sec < maxSectors) difat.push(sec);
  }
  let difatSec = bytes.readUInt32LE(68);
  const numDifat = Math.min(bytes.readUInt32LE(72), 256);
  for (let d = 0; d < numDifat && difatSec < maxSectors; d++) {
    const base = 512 + difatSec * sectorSize;
    const perSector = sectorSize / 4 - 1;
    for (let j = 0; j < perSector; j++) {
      const sec = bytes.readUInt32LE(base + j * 4);
      if (sec < maxSectors) difat.push(sec);
    }
    difatSec = bytes.readUInt32LE(base + perSector * 4);
  }

  const fat = [];
  for (const fatSec of difat) {
    const base = 512 + fatSec * sectorSize;
    if (base + sectorSize > bytes.length) break;
    for (let j = 0; j < sectorSize; j += 4) {
      fat.push(bytes.readUInt32LE(base + j));
    }
  }
  if (!fat.length) return null;

  const readSectorChain = (startSec, limitBytes = maxXml) => {
    const chunks = [];
    let total = 0;
    let cur = startSec;
    const seen = new Set();
    while (cur < maxSectors && !seen.has(cur) && total < limitBytes) {
      seen.add(cur);
      const pos = 512 + cur * sectorSize;
      if (pos + sectorSize > bytes.length) break;
      chunks.push(bytes.subarray(pos, pos + sectorSize));
      total += sectorSize;
      cur = fat[cur] ?? 0xfffffffe;
    }
    return Buffer.concat(chunks);
  };

  const firstDirSector = bytes.readUInt32LE(48);
  if (firstDirSector >= maxSectors) return null;
  const dirBuf = readSectorChain(firstDirSector, 512 * 1024);
  if (dirBuf.length < 128) return null;

  const miniCutoff = bytes.readUInt32LE(56) || 4096;
  const firstMiniFat = bytes.readUInt32LE(60);
  const miniFatBuf = firstMiniFat < maxSectors ? readSectorChain(firstMiniFat, 512 * 1024) : Buffer.alloc(0);
  const miniFat = [];
  for (let j = 0; j + 4 <= miniFatBuf.length; j += 4) miniFat.push(miniFatBuf.readUInt32LE(j));

  const entries = [];
  for (let pos = 0; pos + 128 <= dirBuf.length; pos += 128) {
    const type = dirBuf[pos + 66];
    if (type !== 1 && type !== 2 && type !== 5) continue;
    const nameBytes = Math.min(64, dirBuf.readUInt16LE(pos + 64));
    if (nameBytes < 2) continue;
    const name = dirBuf.subarray(pos, pos + nameBytes - 2).toString('utf16le').replace(/^\x05/, '');
    const startSec = dirBuf.readUInt32LE(pos + 116);
    const size = dirBuf.readUInt32LE(pos + 120);
    entries.push({ name, lower: name.toLowerCase(), type, startSec, size });
  }

  const root = entries.find((e) => e.type === 5);
  const miniStream = root && root.startSec < maxSectors ? readSectorChain(root.startSec, maxArchive) : Buffer.alloc(0);

  const readEntry = (entry) => {
    if (!entry || entry.size === 0 || entry.size > maxXml) return Buffer.alloc(0);
    if (entry.size < miniCutoff && miniStream.length >= 64) {
      const chunks = [];
      let total = 0;
      let cur = entry.startSec;
      const seen = new Set();
      const maxMini = Math.floor(miniStream.length / 64);
      while (cur < maxMini && !seen.has(cur) && total < entry.size) {
        seen.add(cur);
        const pos = cur * 64;
        chunks.push(miniStream.subarray(pos, pos + 64));
        total += 64;
        cur = miniFat[cur] ?? 0xfffffffe;
      }
      return Buffer.concat(chunks).subarray(0, entry.size);
    }
    return readSectorChain(entry.startSec, entry.size + sectorSize).subarray(0, entry.size);
  };

  const wordEntry = entries.find((e) => e.type === 2 && e.lower === 'worddocument');
  if (!wordEntry) return null;
  const wordDoc = readEntry(wordEntry);
  const table1 = readEntry(entries.find((e) => e.type === 2 && e.lower === '1table'));
  const table0 = readEntry(entries.find((e) => e.type === 2 && e.lower === '0table'));
  return { wordDoc, table1, table0 };
}

function extractFromWordFibPieceTable(wordDoc, table1, table0) {
  if (!wordDoc || wordDoc.length < 0x68) return null;
  const wIdent = wordDoc.readUInt16LE(0);
  if (wIdent !== 0xa5ec && wIdent !== 0xa5dc) return null;

  const flags = wordDoc.readUInt16LE(0x0a);
  const table = (flags & 0x0200) !== 0 ? table1 : table0;
  if (!table || table.length < 16) return null;

  const csw = wordDoc.readUInt16LE(0x20);
  const lwPos = 0x22 + csw * 2;
  if (lwPos + 2 > wordDoc.length) return null;
  const cslw = wordDoc.readUInt16LE(lwPos);
  const rgLwPos = lwPos + 2;
  if (cslw < 5 || rgLwPos + cslw * 4 + 2 > wordDoc.length) return null;

  const ccpText = wordDoc.readUInt32LE(rgLwPos + 3 * 4);
  const ccpFtn = wordDoc.readUInt32LE(rgLwPos + 4 * 4);
  const totalChars = ccpText + ccpFtn;
  if (totalChars === 0 || totalChars > maxXml) return null;

  const fcLcbPos = rgLwPos + cslw * 4;
  const cbRgFcLcb = wordDoc.readUInt16LE(fcLcbPos);
  const rgFcLcbStart = fcLcbPos + 2;
  if (cbRgFcLcb <= 33 || rgFcLcbStart + 34 * 8 > wordDoc.length) return null;

  const fcClx = wordDoc.readUInt32LE(rgFcLcbStart + 33 * 8);
  const lcbClx = wordDoc.readUInt32LE(rgFcLcbStart + 33 * 8 + 4);
  if (lcbClx < 5 || fcClx + lcbClx > table.length) return null;

  let pos = fcClx;
  const clxEnd = fcClx + lcbClx;
  while (pos < clxEnd && table[pos] === 0x01) {
    if (pos + 3 > clxEnd) return null;
    const cbGrpprl = table.readUInt16LE(pos + 1);
    pos += 3 + cbGrpprl;
  }
  if (pos + 5 > clxEnd || table[pos] !== 0x02) return null;
  const lcbPcdt = table.readUInt32LE(pos + 1);
  if (pos + 5 + lcbPcdt > clxEnd || lcbPcdt < 16) return null;

  const plc = table.subarray(pos + 5, pos + 5 + lcbPcdt);
  const n = Math.floor((plc.length - 4) / 12);
  if (n < 1) return null;

  const pieces = [];
  let remaining = totalChars;
  for (let i = 0; i < n && remaining > 0; i++) {
    const cpStart = plc.readUInt32LE(i * 4);
    const cpEnd = plc.readUInt32LE((i + 1) * 4);
    if (cpEnd <= cpStart) continue;
    const count = Math.min(cpEnd - cpStart, remaining);
    const pcdPos = (n + 1) * 4 + i * 8;
    const fcVal = plc.readUInt32LE(pcdPos + 2);
    const isCompressed = (fcVal & 0x40000000) !== 0;
    if (isCompressed) {
      const byteOffset = (fcVal & 0x3fffffff) >>> 1;
      if (byteOffset + count > wordDoc.length) return null;
      pieces.push(win1252Decoder.decode(wordDoc.subarray(byteOffset, byteOffset + count)));
    } else {
      const byteOffset = fcVal & 0x3fffffff;
      if (byteOffset + count * 2 > wordDoc.length) return null;
      pieces.push(wordDoc.subarray(byteOffset, byteOffset + count * 2).toString('utf16le'));
    }
    remaining -= count;
  }
  if (!pieces.length) return null;
  return formatDocStreamChars(pieces.join(''));
}

function isReadableWordCodeUnit(code) {
  if (code === 0x09 || code === 0x0a || code === 0x0d || code === 0x0b || code === 0x07) return true;
  if (code >= 0x20 && code <= 0x7e) return true;
  if (code >= 0x00a0 && code <= 0x024f) return true;
  if (code >= 0x1e00 && code <= 0x1eff) return true;
  if (code >= 0x2010 && code <= 0x203a) return true;
  if (code === 0x20ab) return true; // ₫
  return false;
}

function extractReadableRunsFromBinary(buf) {
  // 1) Scan UTF-16LE runs (restricted to Latin/Vietnamese/Punctuation to avoid CJK false positives on ASCII pairs).
  const bestUtf16ByAlign = [[], []];
  for (const align of [0, 1]) {
    let run = [];
    let nonAsciiViet = 0;
    const flush = () => {
      if (run.length >= 8) {
        const s = formatDocStreamChars(String.fromCharCode(...run)).trim();
        const cleaned = s.replace(/^\x05/, '').trim();
        if (
          cleaned.length >= 8 &&
          !OLE_SYSTEM_NAMES.has(cleaned.toLowerCase()) &&
          /[\p{L}]/u.test(cleaned) &&
          (cleaned.includes(' ') || nonAsciiViet >= 2)
        ) {
          bestUtf16ByAlign[align].push(cleaned);
        }
      }
      run = [];
      nonAsciiViet = 0;
    };
    for (let pos = align; pos + 1 < buf.length; pos += 2) {
      const code = buf.readUInt16LE(pos);
      // Reject ASCII pair mistaken for high Latin unless it's genuine Latin/Vietnamese code range.
      if (isReadableWordCodeUnit(code)) {
        run.push(code);
        if (code >= 0x00c0) nonAsciiViet++;
      } else {
        flush();
      }
    }
    flush();
  }

  const utf16Text =
    bestUtf16ByAlign[0].join('\n').length >= bestUtf16ByAlign[1].join('\n').length
      ? bestUtf16ByAlign[0].join('\n')
      : bestUtf16ByAlign[1].join('\n');

  // 2) Scan UTF-8 / Windows-1252 single-byte text runs.
  const singleRuns = [];
  let start = -1;
  const isSingleBytePrintable = (b) =>
    b === 0x09 || b === 0x0a || b === 0x0d || b === 0x0b || b === 0x07 || (b >= 0x20 && b <= 0x7e) || b >= 0x80;

  // Walk byte-by-byte looking for runs containing letters and spaces without null/binary noise.
  let bytesRun = [];
  const flushBytes = () => {
    if (bytesRun.length >= 16) {
      const slice = Uint8Array.from(bytesRun);
      let decoded;
      try {
        decoded = new TextDecoder('utf-8', { fatal: true }).decode(slice);
      } catch {
        decoded = win1252Decoder.decode(slice);
      }
      const formatted = formatDocStreamChars(decoded).trim();
      const letters = (formatted.match(/[\p{L}]/gu) ?? []).length;
      const spaces = (formatted.match(/\s/g) ?? []).length;
      if (
        formatted.length >= 16 &&
        spaces >= 2 &&
        letters >= Math.floor(formatted.length * 0.45) &&
        !OLE_SYSTEM_NAMES.has(formatted.toLowerCase())
      ) {
        singleRuns.push(formatted);
      }
    }
    bytesRun = [];
    start = -1;
  };

  for (let i = 0; i < buf.length; i++) {
    const b = buf[i];
    if (isSingleBytePrintable(b) && b !== 0xff && b !== 0xfe) {
      if (start < 0) start = i;
      bytesRun.push(b);
    } else {
      flushBytes();
    }
  }
  flushBytes();

  const singleText = singleRuns.join('\n');
  if (utf16Text.length >= singleText.length && utf16Text.length >= 15) return utf16Text;
  if (singleText.length >= 15) return singleText;
  return '';
}

export function extractOleDocText(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length < 512 || bytes.length > maxArchive) {
    bad('Tệp Word (.doc) không hợp lệ, bị hỏng hoặc vượt quá giới hạn 3 MB.');
  }
  if (bytes.subarray(0, 8).toString('hex') !== OLE_MAGIC_HEX) {
    bad('Tệp Word (.doc) không đúng định dạng nhị phân OLE2.');
  }

  const ole = parseOleStreams(bytes);
  if (ole?.wordDoc?.length) {
    const pieceText = extractFromWordFibPieceTable(ole.wordDoc, ole.table1, ole.table0);
    if (pieceText && pieceText.trim().length >= 4) {
      return finalizeExtractedText(
        pieceText,
        'Tệp Word (.doc) không có nội dung văn bản đọc được. Vui lòng lưu sang .docx hoặc PDF.',
      );
    }
    // Word 6/95 FIB fcMin..fcMac or stream-level readable run fallback on WordDocument stream.
    const wIdent = ole.wordDoc.length >= 0x20 ? ole.wordDoc.readUInt16LE(0) : 0;
    if (wIdent === 0xa5dc || wIdent === 0xa5ec) {
      const fcMin = ole.wordDoc.readUInt32LE(0x18);
      const fcMac = ole.wordDoc.readUInt32LE(0x1c);
      if (fcMin >= 0x100 && fcMac > fcMin && fcMac <= ole.wordDoc.length && fcMac - fcMin <= maxXml) {
        const sub = extractReadableRunsFromBinary(ole.wordDoc.subarray(fcMin, fcMac));
        if (sub) return finalizeExtractedText(sub);
      }
    }
    const streamFallback = extractReadableRunsFromBinary(ole.wordDoc);
    if (streamFallback) return finalizeExtractedText(streamFallback);
    bad('Tệp Word (.doc) bị hỏng hoặc đang được mã hóa bảo vệ. Vui lòng mở bằng Word và lưu lại thành .docx.');
  }

  // Fallback for simplified/legacy OLE2 containers without standard FAT directory: scan post-header sectors.
  const rawFallback = extractReadableRunsFromBinary(bytes.subarray(512));
  if (!rawFallback) {
    bad('Không đọc được văn bản từ tệp Word (.doc) nhị phân này. Vui lòng lưu tệp sang chuẩn .docx hoặc PDF.');
  }
  return finalizeExtractedText(rawFallback);
}

export function extractWordText(bytes, filename = '') {
  if (!Buffer.isBuffer(bytes) || bytes.length < 4 || bytes.length > maxArchive) {
    bad('Tệp Word không hợp lệ hoặc vượt quá giới hạn 3 MB.');
  }
  const ext = String(filename ?? '').split('.').pop().toLowerCase();
  const hex4 = bytes.subarray(0, 4).toString('hex');
  const hex8 = bytes.length >= 8 ? bytes.subarray(0, 8).toString('hex') : '';
  const headAscii = bytes
    .subarray(0, 16)
    .toString('latin1')
    .replace(/^\xef\xbb\xbf/, '')
    .trimStart();

  if (hex4 === '504b0304') {
    return extractDocxText(bytes);
  }
  if (headAscii.startsWith('{\\rtf')) {
    return extractRtfText(bytes);
  }
  if (hex8 === OLE_MAGIC_HEX) {
    if (ext === 'docx') {
      bad('Tệp này là định dạng Word 97–2003 (.doc) cũ nhưng đang mang đuôi .docx. Hãy giữ đúng đuôi .doc hoặc lưu lại thành .docx.');
    }
    return extractOleDocText(bytes);
  }
  bad('Định dạng tệp Word không hợp lệ hoặc tệp bị hỏng (hỗ trợ .docx, .doc và .rtf).');
}
