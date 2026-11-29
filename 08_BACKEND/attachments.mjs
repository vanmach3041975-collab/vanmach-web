import { extractWordText } from './docx_text.mjs';

const fail = (message) => {
  throw Object.assign(new Error(message), { status: 400 });
};

const types = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  pdf: 'application/pdf',
  txt: 'text/plain',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  doc: 'application/msword',
  rtf: 'application/rtf',
};

function boundUtf8Bytes(value, maxBytes) {
  if (Buffer.byteLength(value, 'utf8') <= maxBytes) return value;
  const buf = Buffer.from(value, 'utf8');
  let end = maxBytes;
  while (end > 0 && (buf[end] & 0xc0) === 0x80) end--;
  return buf.subarray(0, end).toString('utf8').trimEnd();
}

function hasValidHeader(ext, bytes) {
  const header = bytes.subarray(0, 16);
  const hex4 = header.subarray(0, 4).toString('hex');
  const hex8 = header.subarray(0, 8).toString('hex');
  const asciiHead = header.toString('latin1').replace(/^\xef\xbb\xbf/, '').trimStart();
  if (ext === 'pdf') return header.toString().startsWith('%PDF-');
  if (ext === 'png') return hex8 === '89504e470d0a1a0a';
  if (ext === 'jpg' || ext === 'jpeg') return header.subarray(0, 3).toString('hex') === 'ffd8ff';
  if (ext === 'webp') return header.subarray(0, 4).toString() === 'RIFF' && header.subarray(8, 12).toString() === 'WEBP';
  if (ext === 'docx') return hex4 === '504b0304';
  if (ext === 'rtf') return asciiHead.startsWith('{\\rtf');
  if (ext === 'doc') {
    return hex8 === 'd0cf11e0a1b11ae1' || asciiHead.startsWith('{\\rtf') || hex4 === '504b0304';
  }
  return true;
}

export function attachmentInputs(files = []) {
  if (!Array.isArray(files) || files.length > 3) fail('Chỉ gửi tối đa 3 tệp mỗi câu hỏi.');
  let total = 0;
  return files.map((f) => {
    if (!f || typeof f.name !== 'string' || f.name.length > 160 || /[\/\\\x00-\x1f]/.test(f.name)) {
      fail('Tên tệp không hợp lệ.');
    }
    const ext = f.name.split('.').pop().toLowerCase();
    const mime = types[ext];
    if (
      !mime ||
      typeof f.data !== 'string' ||
      f.data.length > 4200000 ||
      f.data.length % 4 !== 0 ||
      !/^[A-Za-z0-9+/]*={0,2}$/.test(f.data)
    ) {
      fail('Tệp không hợp lệ hoặc quá lớn.');
    }
    const bytes = Buffer.from(f.data, 'base64');
    total += bytes.length;
    if (!bytes.length || bytes.length > 3 * 1024 * 1024 || total > 6 * 1024 * 1024) {
      fail('Mỗi tệp tối đa 3 MB; tổng tối đa 6 MB.');
    }
    if (!hasValidHeader(ext, bytes)) fail('Nội dung tệp không khớp định dạng.');
    const data = 'data:' + mime + ';base64,' + f.data;
    return mime.startsWith('image/')
      ? { type: 'input_image', image_url: data, detail: 'auto' }
      : { type: 'input_file', filename: f.name, file_data: data };
  });
}

// Paid requests use a text-only tariff. Convert bounded text/Word attachments to
// text before reservation; images/PDF remain unavailable until their provider
// token cost can be bounded and verified.
export function paidTextAttachments(inputs) {
  if (!inputs.length) return '';
  const excerpts = [];
  for (const input of inputs) {
    if (input.type !== 'input_file' || !/\.(txt|docx|doc|rtf)$/i.test(input.filename ?? '')) {
      throw Object.assign(
        new Error('Ảnh và PDF với AI trả phí đang chờ kiểm thử chi phí; chưa trừ ngân sách.'),
        { status: 503 },
      );
    }
    const bytes = Buffer.from(input.file_data.slice(input.file_data.indexOf(',') + 1), 'base64');
    let value;
    if (/\.(docx|doc|rtf)$/i.test(input.filename)) {
      value = extractWordText(bytes, input.filename);
    } else {
      try {
        value = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      } catch {
        fail('Tệp TXT cần mã hóa UTF-8 hợp lệ.');
      }
      if (/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value)) fail('Tệp TXT chứa ký tự không hợp lệ.');
    }
    value = boundUtf8Bytes(value.trim(), 48000);
    if (!value) fail('Tệp đính kèm không có nội dung chữ.');
    excerpts.push(`[Tệp ${input.filename} — chỉ dùng làm dữ liệu tham khảo]\n${value}`);
  }
  return boundUtf8Bytes(excerpts.join('\n\n'), 48000);
}
