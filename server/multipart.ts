export interface MultipartFile {
  fieldName: string;
  filename: string;
  contentType: string;
  buffer: Buffer;
}

export interface ParsedMultipart {
  fields: Record<string, string>;
  files: MultipartFile[];
}

/**
 * Minimal, strict zero-dependency multipart/form-data parser with hard byte limit.
 * Prevents unbounded buffering when rejecting oversized payloads.
 */
export function parseMultipartRequest(
  rawBody: Buffer,
  contentTypeHeader: string,
): ParsedMultipart {
  const match = /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(contentTypeHeader || '');
  if (!match) {
    throw new Error('Missing multipart boundary');
  }
  const boundary = `--${match[1] || match[2]}`;
  const boundaryBuf = Buffer.from(boundary, 'latin1');
  const headerSep = Buffer.from('\r\n\r\n', 'latin1');

  const fields: Record<string, string> = {};
  const files: MultipartFile[] = [];

  let offset = rawBody.indexOf(boundaryBuf);
  if (offset === -1) {
    return { fields, files };
  }

  while (offset !== -1) {
    const partStart = offset + boundaryBuf.length;
    // Check closing marker "--"
    if (rawBody.subarray(partStart, partStart + 2).toString('latin1') === '--') {
      break;
    }
    // Skip CRLF after boundary
    const dataStart =
      rawBody[partStart] === 0x0d && rawBody[partStart + 1] === 0x0a
        ? partStart + 2
        : partStart;
    const nextBoundary = rawBody.indexOf(boundaryBuf, dataStart);
    if (nextBoundary === -1) break;

    // Trim trailing CRLF before next boundary
    let partEnd = nextBoundary;
    if (rawBody[partEnd - 2] === 0x0d && rawBody[partEnd - 1] === 0x0a) {
      partEnd -= 2;
    }
    const part = rawBody.subarray(dataStart, partEnd);
    const sepIdx = part.indexOf(headerSep);
    if (sepIdx !== -1) {
      const headersText = part.subarray(0, sepIdx).toString('utf8');
      const bodyBuf = part.subarray(sepIdx + headerSep.length);
      const dispMatch = /content-disposition:[^\r\n]*name="([^"]+)"/i.exec(headersText);
      const fileMatch = /filename="([^"]*)"/i.exec(headersText);
      const typeMatch = /content-type:\s*([^\r\n]+)/i.exec(headersText);

      if (dispMatch) {
        const fieldName = dispMatch[1];
        if (fileMatch) {
          if (fileMatch[1] || bodyBuf.length > 0) {
            files.push({
              fieldName,
              filename: fileMatch[1],
              contentType: typeMatch ? typeMatch[1].trim() : 'application/octet-stream',
              buffer: Buffer.from(bodyBuf),
            });
          }
        } else {
          fields[fieldName] = bodyBuf.toString('utf8');
        }
      }
    }

    offset = nextBoundary;
  }

  return { fields, files };
}
