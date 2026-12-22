'use strict';

const fs = require('fs');

const LOCALE = normalizeLocale(process.argv[1] || 'auto');
const TAGS = {
  ti: { zh: ['标题', '歌曲标题。'], en: ['Title', 'Song title.'] },
  ar: { zh: ['歌手', '演唱或演奏者。'], en: ['Artist', 'Singer or performer.'] },
  al: { zh: ['专辑', '所属专辑。'], en: ['Album', 'Album name.'] },
  au: { zh: ['词曲作者', '歌词或词曲作者。'], en: ['Author', 'Lyrics or music author.'] },
  by: { zh: ['制作者', '制作或上传该 LRC 文件的人。'], en: ['Creator', 'Person who made or uploaded this LRC file.'] },
  offset: {
    zh: ['时间偏移', '整体时间偏移（毫秒）；正数提前，负数延后。'],
    en: ['Offset', 'Global time offset in milliseconds; positive shifts earlier, negative shifts later.']
  },
  re: { zh: ['编辑器', '用于生成或编辑歌词的工具。'], en: ['Editor', 'Tool used to create or edit the lyrics.'] },
  ve: { zh: ['版本', 'LRC 文件版本。'], en: ['Version', 'LRC file version.'] },
  length: { zh: ['时长', '歌曲总时长，通常写作 mm:ss。'], en: ['Length', 'Total length of the song, usually mm:ss.'] },
  la: { zh: ['语言', '歌词语言。'], en: ['Language', 'Language of the lyrics.'] },
  id: { zh: ['标识', '歌词或曲目标识。'], en: ['ID', 'Identifier of the lyrics or track.'] },
  '#': { zh: ['注释', '注释或附加标识。'], en: ['Comment', 'Comment or extra identifier.'] }
};

const docs = new Map();
let buffer = Buffer.alloc(0);
let shuttingDown = false;

function normalizeLocale(value) {
  if (/^zh/i.test(value)) return 'zh';
  if (/^en/i.test(value)) return 'en';
  const system = (Intl.DateTimeFormat().resolvedOptions().locale || process.env.LANG || '').toLowerCase();
  return system.startsWith('zh') ? 'zh' : 'en';
}

function lineText(text, lineNumber) {
  if (lineNumber < 0) return null;
  let start = 0;
  for (let line = 0; line < lineNumber; line++) {
    const newline = text.indexOf('\n', start);
    if (newline < 0) return null;
    start = newline + 1;
  }
  let end = text.indexOf('\n', start);
  if (end < 0) end = text.length;
  let line = text.slice(start, end);
  if (line.endsWith('\r')) line = line.slice(0, -1);
  return line;
}

function tagAt(line, character) {
  const pattern = /\[([A-Za-z#][A-Za-z0-9_-]*):([^\]]*)\]/g;
  let match;
  while ((match = pattern.exec(line)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    if (character >= start && character <= end) {
      return { name: match[1], value: match[2], start, end };
    }
  }
  return null;
}

function describe(tag) {
  const zh = LOCALE === 'zh';
  const key = tag.name.toLowerCase();
  const info = Object.prototype.hasOwnProperty.call(TAGS, key) ? TAGS[key] : null;
  const label = info ? info[LOCALE][0] : zh ? '自定义标签' : 'Custom tag';
  const description = info ? info[LOCALE][1] : zh ? '非标准 LRC 元数据标签。' : 'Non-standard LRC metadata tag.';
  let value = `**${label}** (\`[${tag.name}:...]\`)\n\n${description}`;
  if (tag.value !== '') {
    value += `\n\n${zh ? '当前值' : 'Current value'}${zh ? '：' : ': '}\`${tag.value}\``;
  }
  return value;
}

function readUri(uri) {
  try {
    if (!uri.startsWith('file://')) return null;
    let file = decodeURIComponent(new URL(uri).pathname);
    if (/^\/[A-Za-z]:/.test(file)) file = file.slice(1);
    return fs.readFileSync(file, 'utf8');
  } catch {
    return null;
  }
}

function applyChange(text, change) {
  if (!change || typeof change.text !== 'string') return text;
  if (!change.range) return change.text;
  const offsetOf = (position) => {
    let line = 0;
    let offset = 0;
    while (line < position.line) {
      const newline = text.indexOf('\n', offset);
      if (newline < 0) {
        offset = text.length;
        break;
      }
      offset = newline + 1;
      line++;
    }
    return Math.min(offset + position.character, text.length);
  };
  const start = offsetOf(change.range.start);
  const end = offsetOf(change.range.end);
  return text.slice(0, start) + change.text + text.slice(end);
}

function hover(params) {
  const document = params.textDocument;
  const position = params.position;
  if (!document || !position) return null;
  const text = docs.has(document.uri) ? docs.get(document.uri) : readUri(document.uri);
  if (text == null) return null;
  const line = lineText(text, position.line);
  if (line == null) return null;
  const tag = tagAt(line, position.character);
  if (!tag) return null;
  return {
    contents: { kind: 'markdown', value: describe(tag) },
    range: {
      start: { line: position.line, character: tag.start },
      end: { line: position.line, character: tag.end }
    }
  };
}

function send(message) {
  const payload = Buffer.from(JSON.stringify(message), 'utf8');
  process.stdout.write(`Content-Length: ${payload.length}\r\n\r\n`);
  process.stdout.write(payload);
}

function handle(message) {
  if (!message || typeof message !== 'object') return;
  const { id, method, params } = message;
  const respond = (result) => {
    if (id !== undefined) send({ jsonrpc: '2.0', id, result });
  };
  switch (method) {
    case 'initialize':
      respond({
        capabilities: {
          positionEncoding: 'utf-16',
          textDocumentSync: 1,
          hoverProvider: true
        },
        serverInfo: { name: 'lrc-lyrics-hover', version: '1.1.0' }
      });
      break;
    case 'initialized':
      break;
    case 'shutdown':
      shuttingDown = true;
      respond(null);
      break;
    case 'exit':
      process.exit(shuttingDown ? 0 : 1);
      break;
    case 'textDocument/didOpen':
      if (params && params.textDocument) {
        docs.set(params.textDocument.uri, params.textDocument.text || '');
      }
      break;
    case 'textDocument/didChange':
      if (params && params.textDocument && docs.has(params.textDocument.uri)) {
        let text = docs.get(params.textDocument.uri);
        for (const change of params.contentChanges || []) text = applyChange(text, change);
        docs.set(params.textDocument.uri, text);
      }
      break;
    case 'textDocument/didClose':
      if (params && params.textDocument) docs.delete(params.textDocument.uri);
      break;
    case 'textDocument/hover':
      respond(hover(params || {}));
      break;
    default:
      respond(null);
  }
}

process.stdin.on('data', (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  for (;;) {
    const headerEnd = buffer.indexOf('\r\n\r\n');
    if (headerEnd < 0) break;
    const header = buffer.slice(0, headerEnd).toString('ascii');
    const lengthMatch = /Content-Length:\s*(\d+)/i.exec(header);
    if (!lengthMatch) {
      buffer = buffer.slice(headerEnd + 4);
      continue;
    }
    const length = Number(lengthMatch[1]);
    const bodyStart = headerEnd + 4;
    if (buffer.length < bodyStart + length) break;
    const body = buffer.slice(bodyStart, bodyStart + length).toString('utf8');
    buffer = buffer.slice(bodyStart + length);
    try {
      handle(JSON.parse(body));
    } catch {
      // Ignore malformed messages.
    }
  }
});

process.stdin.on('end', () => process.exit(0));
process.stdin.on('close', () => process.exit(0));
