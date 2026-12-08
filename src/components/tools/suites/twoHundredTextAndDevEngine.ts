export interface TextDevDefaults {
  textLabel: string;
  defaultText: string;
  secondaryLabel?: string;
  defaultSecondary?: string;
  optionLabel?: string;
  defaultOption?: string;
  options?: { value: string; label: string }[];
}

export function getTextDevDefaults(toolId: string): TextDevDefaults {
  switch (toolId) {
    case 'text-syllable-flesch-kincaid-grade':
      return {
        textLabel: 'Paragraph or Essay to Score',
        defaultText:
          'Modern browser tools empower users to edit files locally with zero round-trip latency. Clear writing helps readers grasp technical workflows quickly.',
      };
    case 'text-nato-phonetic-spelling-audio':
      return { textLabel: 'Callsign, Serial, or Phrase', defaultText: 'TOOLSTACK-2026' };
    case 'text-upside-down-flip-generator':
      return { textLabel: 'Text to Flip Upside Down', defaultText: 'ToolStack Precision' };
    case 'text-sql-in-clause-batch-formatter':
      return {
        textLabel: 'Line-by-Line Values or IDs',
        defaultText: '1001\n1002\n1003\n1045\n1088',
        optionLabel: 'Value Quoting Mode',
        defaultOption: 'single-quotes',
        options: [
          { value: 'single-quotes', label: "Single Quotes ('1001', '1002')" },
          { value: 'numeric', label: 'Unquoted Numbers (1001, 1002)' },
        ],
      };
    case 'text-markdown-table-to-csv-tsv':
      return {
        textLabel: 'Markdown Pipe Table',
        defaultText: '| ID | Tool | Category |\n| --- | --- | --- |\n| 1 | Compress PDF | pdf |\n| 2 | Resize Image | image |',
        optionLabel: 'Output Format',
        defaultOption: 'csv',
        options: [
          { value: 'csv', label: 'Comma-Separated (CSV)' },
          { value: 'tsv', label: 'Tab-Separated (TSV)' },
        ],
      };
    case 'text-rot13-caesar-cipher-decoder':
      return {
        textLabel: 'Plaintext or Ciphertext',
        defaultText: 'Uryyb Jbeyq sebz GbbyFgnpx',
        secondaryLabel: 'Caesar Shift Offset (13 = ROT13)',
        defaultSecondary: '13',
      };
    case 'text-diacritics-accent-cleaner':
      return { textLabel: 'Accented Unicode Text', defaultText: 'Café crème brûlée à la carte — São Paulo, Zürich, Łódź' };
    case 'text-line-prefix-suffix-formatter':
      return {
        textLabel: 'Multi-line List',
        defaultText: 'index.html\nserver.ts\npackage.json',
        secondaryLabel: 'Prefix|Suffix (pipe separated)',
        defaultSecondary: 'src/|',
      };
    case 'text-zalgo-glitch-unicode-generator':
      return {
        textLabel: 'Base Text',
        defaultText: 'SYSTEM OVERRIDE',
        secondaryLabel: 'Combining Mark Intensity (1-8)',
        defaultSecondary: '3',
      };
    case 'text-word-frequency-counter-density':
      return {
        textLabel: 'Article or Content Copy',
        defaultText: 'PDF compression reduces file size while preserving text clarity. Reliable PDF tools optimize images and fonts safely.',
      };
    case 'text-case-camel-snake-kebab-pascal':
      return { textLabel: 'Identifier or Headline', defaultText: 'user profile settings controller v2' };
    case 'text-zero-width-character-detector':
      return { textLabel: 'Text to Inspect / Strip Invisible Characters', defaultText: 'Cle\u200Ban\u200D Tex\uFEFFt Sample' };
    case 'text-morse-code-wpm-synthesizer':
      return {
        textLabel: 'Text or Morse Code (dots/dashes)',
        defaultText: 'SOS TOOLSTACK',
        optionLabel: 'Direction',
        defaultOption: 'encode',
        options: [
          { value: 'encode', label: 'Text -> Morse Code' },
          { value: 'decode', label: 'Morse Code -> Text' },
        ],
      };
    case 'text-csv-delimiter-sniffer-swapper':
      return {
        textLabel: 'Delimited Data Rows',
        defaultText: 'name;role;score\nAda;Engineer;99\nAlan;Mathematician;98',
        optionLabel: 'Target Output Delimiter',
        defaultOption: ',',
        options: [
          { value: ',', label: 'Comma (,)' },
          { value: '\t', label: 'Tab (\\t)' },
          { value: '|', label: 'Pipe (|)' },
        ],
      };
    case 'text-base64-utf8-chunk-inspector':
      return {
        textLabel: 'UTF-8 Text or Base64 String',
        defaultText: 'ToolStack UTF-8 🚀 Check',
        optionLabel: 'Mode',
        defaultOption: 'encode',
        options: [
          { value: 'encode', label: 'UTF-8 -> Base64 + Hex Bytes' },
          { value: 'decode', label: 'Base64 -> UTF-8 Text' },
        ],
      };
    case 'text-bullet-to-numbered-hierarchy':
      return { textLabel: 'Bulleted List (- or *)', defaultText: '- Phase 1 Audit\n  - Check DOM\n  - Check APIs\n- Phase 2 Verification' };
    case 'text-subtitle-srt-timestamp-shifter':
      return {
        textLabel: 'SRT Subtitle Block',
        defaultText: '1\n00:00:05,200 --> 00:00:08,750\nWelcome to the demonstration.\n\n2\n00:00:09,000 --> 00:00:12,400\nAll timestamps shift cleanly.',
        secondaryLabel: 'Shift Offset (milliseconds, e.g. 1500 or -500)',
        defaultSecondary: '1500',
      };
    case 'text-bibtex-citation-formatter':
      return {
        textLabel: 'Key|Author|Title|Journal/Publisher|Year',
        defaultText: 'shannon1948|Claude Shannon|A Mathematical Theory of Communication|Bell System Technical Journal|1948',
      };
    case 'text-whitespace-tab-space-entabber':
      return {
        textLabel: 'Indented Code / Text',
        defaultText: '\tfunction hello() {\n\t\treturn "world";\n\t}',
        optionLabel: 'Conversion',
        defaultOption: 'spaces-4',
        options: [
          { value: 'spaces-4', label: 'Tabs -> 4 Spaces' },
          { value: 'spaces-2', label: 'Tabs -> 2 Spaces' },
          { value: 'tabs', label: 'Spaces (4) -> Tabs' },
        ],
      };
    case 'text-random-name-picker-wheel':
      return { textLabel: 'Entries (one per line)', defaultText: 'Alice\nBob\nCharlie\nDiana\nEthan' };

    // 20 DEVELOPER TOOLS
    case 'dev-cron-schedule-human-explainer':
      return { textLabel: '5-Field Cron Expression', defaultText: '*/15 9-17 * * 1-5' };
    case 'dev-curl-to-fetch-axios-python':
      return {
        textLabel: 'cURL Command',
        defaultText: `curl -X POST https://api.example.com/v1/items -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" -d '{"name":"widget","qty":2}'`,
      };
    case 'dev-chmod-calculator-symbolic':
      return { textLabel: 'Octal Mode (e.g. 755) or Symbolic (e.g. rwxr-xr-x)', defaultText: '755' };
    case 'dev-jwt-decoder-expiry-debugger':
      return {
        textLabel: 'JWT Token (header.payload.sig)',
        defaultText:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyMyIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc2MDAwMDAwMCwiZXhwIjoxODAwMDAwMDAwfQ.signature',
      };
    case 'dev-regex-cheat-tester-highlighter':
      return {
        textLabel: 'Test Corpus String',
        defaultText: 'Orders: #ORD-1042 ($49.99), #ORD-1043 ($120.00)',
        secondaryLabel: 'RegExp Pattern (without slashes)',
        defaultSecondary: '#ORD-(\\d+)',
      };
    case 'dev-url-querystring-deep-parser':
      return {
        textLabel: 'Full URL with Query Params',
        defaultText: 'https://toolstack.example/search?category=pdf&tag=compress&page=2&sort=popular#results',
      };
    case 'dev-http-status-code-lookup-mock':
      return { textLabel: 'Status Code or Keyword (e.g. 429, 200, gateway)', defaultText: '429' };
    case 'dev-uuid-v4-v7-bulk-generator':
      return {
        textLabel: 'Number of UUIDs (1-50)',
        defaultText: '10',
        optionLabel: 'UUID Version',
        defaultOption: 'v7',
        options: [
          { value: 'v7', label: 'UUID v7 (RFC 9562 Time-Ordered)' },
          { value: 'v4', label: 'UUID v4 (Random CSPRNG)' },
        ],
      };
    case 'dev-dockerfile-linter-best-practices':
      return {
        textLabel: 'Dockerfile Source',
        defaultText: 'FROM node:latest\nWORKDIR /app\nADD . .\nRUN npm install\nCMD ["node", "server.js"]',
      };
    case 'dev-gitignore-generator-by-stack':
      return {
        textLabel: 'Stacks (comma separated: node, python, nextjs, go, rust, macos, vscode)',
        defaultText: 'node, nextjs, vscode, macos',
      };
    case 'dev-css-box-shadow-elevation-generator':
      return {
        textLabel: 'Elevation Level (1-5) or RGBA Shadow Tint',
        defaultText: '3',
      };
    case 'dev-css-glassmorphism-backdrop-maker':
      return {
        textLabel: 'Blur (px) and Opacity (0.05-0.9), e.g. 16, 0.18',
        defaultText: '16, 0.18',
      };
    case 'dev-json-to-typescript-interface':
      return {
        textLabel: 'Sample JSON Object',
        defaultText: '{\n  "id": 42,\n  "name": "ToolStack",\n  "published": true,\n  "tags": ["seo", "pdf"],\n  "meta": { "version": 2, "latencyMs": 14.5 }\n}',
      };
    case 'dev-html-entity-encode-decode':
      return {
        textLabel: 'HTML String or Escaped Entities',
        defaultText: '<div class="card">&copy; 2026 "ToolStack" & more</div>',
        optionLabel: 'Action',
        defaultOption: 'encode',
        options: [
          { value: 'encode', label: 'Encode Special Characters -> Entities' },
          { value: 'decode', label: 'Decode Entities -> Raw Text' },
        ],
      };
    case 'dev-yaml-to-json-json-to-yaml':
      return {
        textLabel: 'JSON or Simple Key:Value YAML Input',
        defaultText: '{\n  "service": "api-gateway",\n  "port": 3000,\n  "tls": true,\n  "routes": ["/api/health", "/api/tools"]\n}',
      };
    case 'dev-semver-version-bump-calculator':
      return {
        textLabel: 'Current SemVer (e.g. 2.4.9)',
        defaultText: '2.4.9',
        optionLabel: 'Bump Type',
        defaultOption: 'minor',
        options: [
          { value: 'major', label: 'Major (Breaking)' },
          { value: 'minor', label: 'Minor (Feature)' },
          { value: 'patch', label: 'Patch (Fix)' },
          { value: 'prerelease', label: 'Pre-release (-rc.0)' },
        ],
      };
    case 'dev-svg-path-optimizer-minifier':
      return {
        textLabel: 'SVG Path Data (d attribute or full <svg>)',
        defaultText: 'M 10.0000 20.0000 L 150.5000 20.0000 L 150.5000 120.2500 Z',
      };
    case 'dev-ip-subnet-cidr-range-calculator':
      return { textLabel: 'IPv4 CIDR Block', defaultText: '192.168.10.25/24' };
    case 'dev-user-agent-string-analyzer':
      return {
        textLabel: 'User-Agent Header String',
        defaultText:
          typeof navigator !== 'undefined'
            ? navigator.userAgent
            : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36',
      };
    case 'dev-css-clamp-fluid-typography':
      return {
        textLabel: 'minPx, maxPx, minViewportPx, maxViewportPx',
        defaultText: '16, 40, 360, 1280',
      };
    default:
      return { textLabel: 'Input Data', defaultText: 'Sample Input' };
  }
}

const MORSE_MAP: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
};
const MORSE_REV: Record<string, string> = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

export function playMorseAudio(morseString: string): void {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const unit = 0.065;
  let t = ctx.currentTime + 0.05;
  for (const ch of morseString.slice(0, 120)) {
    if (ch === '.' || ch === '-') {
      const dur = ch === '.' ? unit : unit * 3;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 680;
      gain.gain.setValueAtTime(0.15, t);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
      t += dur + unit;
    } else if (ch === ' ') {
      t += unit * 2;
    } else if (ch === '/') {
      t += unit * 5;
    }
  }
}

function shiftSrtMs(ts: string, deltaMs: number): string {
  const m = ts.match(/^(\d{2}):(\d{2}):(\d{2}),(\d{3})$/);
  if (!m) return ts;
  const totalMs =
    Number(m[1]) * 3600000 + Number(m[2]) * 60000 + Number(m[3]) * 1000 + Number(m[4]) + deltaMs;
  const clamped = Math.max(0, totalMs);
  const hh = Math.floor(clamped / 3600000);
  const mm = Math.floor((clamped % 3600000) / 60000);
  const ss = Math.floor((clamped % 60000) / 1000);
  const ms = clamped % 1000;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function generateUuidV7(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const now = BigInt(Date.now());
  bytes[0] = Number((now >> 40n) & 0xffn);
  bytes[1] = Number((now >> 32n) & 0xffn);
  bytes[2] = Number((now >> 24n) & 0xffn);
  bytes[3] = Number((now >> 16n) & 0xffn);
  bytes[4] = Number((now >> 8n) & 0xffn);
  bytes[5] = Number(now & 0xffn);
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function runTwoHundredTextOrDevTool(params: {
  toolId: string;
  textInput: string;
  secondaryInput: string;
  optionA: string;
}): { output: string; morsePlayable?: string } {
  const { toolId, textInput, secondaryInput, optionA } = params;

  switch (toolId) {
    // ================= TEXT (20) =================
    case 'text-syllable-flesch-kincaid-grade': {
      const words = textInput.trim().split(/\s+/).filter(Boolean);
      const sentences = Math.max(1, textInput.split(/[.!?]+/).filter((s) => s.trim().length > 0).length);
      const countSyl = (w: string) => {
        const clean = w.toLowerCase().replace(/[^a-z]/g, '');
        if (clean.length <= 3) return clean.length > 0 ? 1 : 0;
        const stripped = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
        const matches = stripped.match(/[aeiouy]{1,2}/g);
        return Math.max(1, matches ? matches.length : 1);
      };
      const syllables = words.reduce((s, w) => s + countSyl(w), 0);
      const wc = Math.max(1, words.length);
      const ease = Math.max(0, Math.min(100, 206.835 - 1.015 * (wc / sentences) - 84.6 * (syllables / wc)));
      const grade = Math.max(0, 0.39 * (wc / sentences) + 11.8 * (syllables / wc) - 15.59);
      return {
        output: `Words: ${words.length}\nSentences: ${sentences}\nEstimated Syllables: ${syllables}\nFlesch Reading Ease: ${ease.toFixed(1)} / 100\nFlesch-Kincaid Grade Level: ${grade.toFixed(1)}`,
      };
    }

    case 'text-nato-phonetic-spelling-audio': {
      const nato: Record<string, string> = {
        A: 'Alfa', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot', G: 'Golf', H: 'Hotel',
        I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima', M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa',
        Q: 'Quebec', R: 'Romeo', S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey',
        X: 'X-ray', Y: 'Yankee', Z: 'Zulu', '0': 'Zero', '1': 'One', '2': 'Two', '3': 'Three',
        '4': 'Four', '5': 'Five', '6': 'Six', '7': 'Seven', '8': 'Eight', '9': 'Niner', '-': 'Dash',
      };
      const out = textInput.toUpperCase().split('').map((c) => nato[c] || (c === ' ' ? '/' : c)).join(' ');
      return { output: out };
    }

    case 'text-upside-down-flip-generator': {
      const flip: Record<string, string> = {
        a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l',
        m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x',
        y: 'ʎ', z: 'z', A: '∀', B: 'q', C: 'Ɔ', D: 'p', E: 'Ǝ', F: 'Ⅎ', G: 'פ', H: 'H', I: 'I', J: 'ſ',
        K: 'ʞ', L: '˥', M: 'W', N: 'N', O: 'O', P: 'Ԁ', Q: 'Q', R: 'ɹ', S: 'S', T: '┴', U: '∩', V: 'Λ',
        W: 'M', X: 'X', Y: '⅄', Z: 'Z', '?': '¿', '!': '¡', '.': '˙', ',': "'",
      };
      return { output: textInput.split('').reverse().map((c) => flip[c] || c).join('') };
    }

    case 'text-sql-in-clause-batch-formatter': {
      const items = textInput.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
      const formatted = items.map((s) => (optionA === 'numeric' && /^-?\d+(\.\d+)?$/.test(s) ? s : `'${s.replace(/'/g, "''")}'`));
      return { output: `IN (\n  ${formatted.join(',\n  ')}\n)` };
    }

    case 'text-markdown-table-to-csv-tsv': {
      const sep = optionA === 'tsv' ? '\t' : ',';
      const rows = textInput
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.includes('|') && !/^\|?[\s:-]+\|?$/.test(l.replace(/\|/g, '').trim() ? l : '---'))
        .filter((l) => !/^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(l))
        .map((l) =>
          l
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((cell) => {
              const v = cell.trim();
              return sep === ',' && /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
            })
            .join(sep)
        );
      return { output: rows.join('\n') };
    }

    case 'text-rot13-caesar-cipher-decoder': {
      const shift = ((Number(secondaryInput) || 13) % 26 + 26) % 26;
      const out = textInput.replace(/[A-Za-z]/g, (c) => {
        const base = c <= 'Z' ? 65 : 97;
        return String.fromCharCode(((c.charCodeAt(0) - base + shift) % 26) + base);
      });
      return { output: `Caesar Shift (+${shift}):\n${out}` };
    }

    case 'text-diacritics-accent-cleaner':
      return { output: textInput.normalize('NFD').replace(/[\u0300-\u036f]/g, '') };

    case 'text-line-prefix-suffix-formatter': {
      const [prefix = '', suffix = ''] = (secondaryInput || '|').split('|');
      return {
        output: textInput
          .split('\n')
          .map((l) => `${prefix}${l}${suffix}`)
          .join('\n'),
      };
    }

    case 'text-zalgo-glitch-unicode-generator': {
      const marks = ['̍', '̎', '̄', '̅', '̿', '̑', '̆', '̐', '͒', '͗', '͑', '̇', '̈', '̣', '̩', '̪'];
      const lvl = Math.max(1, Math.min(8, Number(secondaryInput) || 3));
      const out = Array.from(textInput)
        .map((ch) => {
          if (ch === ' ' || ch === '\n') return ch;
          let s = ch;
          for (let i = 0; i < lvl; i++) s += marks[Math.floor(Math.random() * marks.length)];
          return s;
        })
        .join('');
      return { output: out };
    }

    case 'text-word-frequency-counter-density': {
      const words = textInput.toLowerCase().match(/[a-z0-9']+/g) || [];
      const counts = new Map<string, number>();
      words.forEach((w) => counts.set(w, (counts.get(w) || 0) + 1));
      const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
      return {
        output: [
          `Total Words: ${words.length} | Unique Words: ${sorted.length}`,
          '',
          ...sorted.slice(0, 25).map(([w, c]) => `${w.padEnd(20)} ${String(c).padStart(4)}  (${((c / Math.max(1, words.length)) * 100).toFixed(1)}%)`),
        ].join('\n'),
      };
    }

    case 'text-case-camel-snake-kebab-pascal': {
      const words = textInput.trim().replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
      const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
      return {
        output: [
          `camelCase:     ${words.map((w, i) => (i === 0 ? w : cap(w))).join('')}`,
          `PascalCase:    ${words.map(cap).join('')}`,
          `snake_case:    ${words.join('_')}`,
          `kebab-case:    ${words.join('-')}`,
          `CONSTANT_CASE: ${words.join('_').toUpperCase()}`,
          `Title Case:    ${words.map(cap).join(' ')}`,
        ].join('\n'),
      };
    }

    case 'text-zero-width-character-detector': {
      const regex = /[\u200B-\u200D\uFEFF\u2060]/g;
      const matches = Array.from(textInput.matchAll(regex));
      const report = matches.map((m) => `Index ${m.index}: U+${m[0].charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`);
      const cleaned = textInput.replace(regex, '');
      return {
        output: `Detected ${matches.length} invisible character(s):\n${report.join('\n') || 'None found'}\n\nCleaned Text:\n${cleaned}`,
      };
    }

    case 'text-morse-code-wpm-synthesizer': {
      if (optionA === 'decode') {
        const decoded = textInput
          .trim()
          .split(/\s*\/\s*|\s{3,}/)
          .map((word) => word.trim().split(/\s+/).map((sym) => MORSE_REV[sym] || '').join(''))
          .join(' ');
        return { output: `Decoded Text:\n${decoded}` };
      }
      const encoded = textInput
        .toUpperCase()
        .split('')
        .map((c) => (c === ' ' ? '/' : MORSE_MAP[c] || ''))
        .filter(Boolean)
        .join(' ');
      return { output: encoded, morsePlayable: encoded };
    }

    case 'text-csv-delimiter-sniffer-swapper': {
      const sample = textInput.split('\n')[0] || '';
      const candidates = [',', ';', '\t', '|'];
      const detected = candidates.sort((a, b) => sample.split(b).length - sample.split(a).length)[0];
      const converted = textInput
        .split('\n')
        .map((r) => r.split(detected).join(optionA))
        .join('\n');
      const label = detected === '\t' ? 'TAB' : detected;
      return { output: `Detected Delimiter: "${label}"\n\nConverted Output:\n${converted}` };
    }

    case 'text-base64-utf8-chunk-inspector': {
      if (optionA === 'decode') {
        const bin = atob(textInput.trim());
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        return { output: new TextDecoder().decode(bytes) };
      }
      const bytes = new TextEncoder().encode(textInput);
      const b64 = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(' ');
      return { output: `Base64:\n${b64}\n\nUTF-8 Byte Length: ${bytes.length}\nHex Bytes:\n${hex}` };
    }

    case 'text-bullet-to-numbered-hierarchy': {
      const counters: number[] = [0, 0, 0, 0];
      const lines = textInput.split('\n').map((line) => {
        const match = line.match(/^(\s*)[-*•]\s+(.*)$/);
        if (!match) return line;
        const depth = Math.min(3, Math.floor(match[1].length / 2));
        counters[depth] += 1;
        for (let i = depth + 1; i < counters.length; i++) counters[i] = 0;
        const label = counters.slice(0, depth + 1).join('.');
        return `${match[1]}${label}. ${match[2]}`;
      });
      return { output: lines.join('\n') };
    }

    case 'text-subtitle-srt-timestamp-shifter': {
      const deltaMs = Number(secondaryInput) || 0;
      const out = textInput.replace(/(\d{2}:\d{2}:\d{2},\d{3})/g, (m) => shiftSrtMs(m, deltaMs));
      return { output: out };
    }

    case 'text-bibtex-citation-formatter': {
      const [key = 'ref2026', author = 'Author Name', title = 'Untitled Paper', journal = 'Journal', year = '2026'] =
        textInput.split('|').map((s) => s.trim());
      return {
        output: `@article{${key},\n  author  = {${author}},\n  title   = {${title}},\n  journal = {${journal}},\n  year    = {${year}}\n}`,
      };
    }

    case 'text-whitespace-tab-space-entabber': {
      if (optionA === 'tabs') {
        return { output: textInput.replace(/    /g, '\t') };
      }
      const spaces = optionA === 'spaces-2' ? '  ' : '    ';
      return { output: textInput.replace(/\t/g, spaces) };
    }

    case 'text-random-name-picker-wheel': {
      const entries = textInput.split('\n').map((s) => s.trim()).filter(Boolean);
      if (entries.length === 0) return { output: 'Add at least one entry.' };
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      const winner = entries[arr[0] % entries.length];
      return { output: `Winner Selected (CSPRNG): ${winner}\nPool Size: ${entries.length} entries` };
    }

    // ================= DEVELOPER (20) =================
    case 'dev-cron-schedule-human-explainer': {
      const parts = textInput.trim().split(/\s+/);
      if (parts.length !== 5) return { output: 'Enter a standard 5-field cron expression: minute hour day-of-month month day-of-week.' };
      const [min, hr, dom, mon, dow] = parts;
      const explain = (v: string, unit: string) =>
        v === '*' ? `every ${unit}` : v.startsWith('*/') ? `every ${v.slice(2)} ${unit}(s)` : `${unit} ${v}`;
      return {
        output: [
          `Expression: ${textInput.trim()}`,
          `Human Summary: Runs at ${explain(min, 'minute')}, past ${explain(hr, 'hour')}, on ${explain(dom, 'day of month')}, in ${explain(mon, 'month')}, on ${explain(dow, 'day of week')}.`,
          '',
          `Fields Breakdown:`,
          `- Minute (0-59):       ${min}`,
          `- Hour (0-23):         ${hr}`,
          `- Day of Month (1-31): ${dom}`,
          `- Month (1-12):        ${mon}`,
          `- Day of Week (0-6):   ${dow}`,
        ].join('\n'),
      };
    }

    case 'dev-curl-to-fetch-axios-python': {
      const cmd = textInput.replace(/\\\n/g, ' ').trim();
      const urlMatch = cmd.match(/https?:\/\/[^\s'"]+/);
      const url = urlMatch ? urlMatch[0] : 'https://api.example.com/endpoint';
      const methodMatch = cmd.match(/-X\s+([A-Z]+)/i);
      const dataMatch = cmd.match(/(?:-d|--data(?:-raw)?)\s+(['"])([\s\S]*?)\1/);
      const method = (methodMatch?.[1] || (dataMatch ? 'POST' : 'GET')).toUpperCase();
      const headers: Record<string, string> = {};
      const hRegex = /-H\s+(['"])(.*?)\1/g;
      let hm: RegExpExecArray | null;
      while ((hm = hRegex.exec(cmd)) !== null) {
        const idx = hm[2].indexOf(':');
        if (idx > 0) headers[hm[2].slice(0, idx).trim()] = hm[2].slice(idx + 1).trim();
      }
      const fetchSnippet = `const res = await fetch(${JSON.stringify(url)}, {\n  method: ${JSON.stringify(method)},\n  headers: ${JSON.stringify(headers, null, 2)}${dataMatch ? `,\n  body: ${JSON.stringify(dataMatch[2])}` : ''}\n});\nconst data = await res.json();`;
      const pySnippet = `import requests\n\nres = requests.${method.toLowerCase()}(\n    ${JSON.stringify(url)},\n    headers=${JSON.stringify(headers)}${dataMatch ? `,\n    data=${JSON.stringify(dataMatch[2])}` : ''}\n)\nprint(res.json())`;
      return { output: `// JavaScript fetch\n${fetchSnippet}\n\n# Python requests\n${pySnippet}` };
    }

    case 'dev-chmod-calculator-symbolic': {
      const val = textInput.trim();
      const mapSym = (d: number) => `${d & 4 ? 'r' : '-'}${d & 2 ? 'w' : '-'}${d & 1 ? 'x' : '-'}`;
      if (/^[0-7]{3}$/.test(val)) {
        const [u, g, o] = val.split('').map(Number);
        return {
          output: `Octal: ${val}\nSymbolic: -${mapSym(u)}${mapSym(g)}${mapSym(o)}\nOwner: ${mapSym(u)} | Group: ${mapSym(g)} | Public: ${mapSym(o)}\nCommand: chmod ${val} <file>`,
        };
      }
      const sym = val.replace(/^-/, '');
      if (/^[r-][w-][x-][r-][w-][x-][r-][w-][x-]$/.test(sym)) {
        const toNum = (s: string) => (s[0] === 'r' ? 4 : 0) + (s[1] === 'w' ? 2 : 0) + (s[2] === 'x' ? 1 : 0);
        const oct = `${toNum(sym.slice(0, 3))}${toNum(sym.slice(3, 6))}${toNum(sym.slice(6, 9))}`;
        return { output: `Symbolic: ${sym}\nOctal: ${oct}\nCommand: chmod ${oct} <file>` };
      }
      return { output: 'Enter a 3-digit octal mode (e.g. 755, 644) or 9-character symbolic string (e.g. rwxr-xr-x).' };
    }

    case 'dev-jwt-decoder-expiry-debugger': {
      const parts = textInput.trim().split('.');
      if (parts.length < 2) return { output: 'Malformed JWT: expected header.payload.signature segments.' };
      try {
        const decodeB64Url = (s: string) => {
          const pad = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
          return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(pad), (c) => c.charCodeAt(0))));
        };
        const header = decodeB64Url(parts[0]);
        const payload = decodeB64Url(parts[1]);
        const expStatus = payload.exp
          ? Date.now() > payload.exp * 1000
            ? `EXPIRED on ${new Date(payload.exp * 1000).toISOString()}`
            : `ACTIVE until ${new Date(payload.exp * 1000).toISOString()}`
          : 'No exp claim present';
        return {
          output: `Expiry Status: ${expStatus}\n\nHeader:\n${JSON.stringify(header, null, 2)}\n\nPayload:\n${JSON.stringify(payload, null, 2)}`,
        };
      } catch {
        return { output: 'Invalid Base64Url JSON inside JWT header or payload.' };
      }
    }

    case 'dev-regex-cheat-tester-highlighter': {
      try {
        const re = new RegExp(secondaryInput || '\\w+', 'g');
        const matches = Array.from(textInput.matchAll(re));
        return {
          output: `Pattern: /${re.source}/${re.flags}\nTotal Matches: ${matches.length}\n\n${
            matches.length > 0
              ? matches.map((m, i) => `[${i + 1}] index=${m.index} match="${m[0]}" groups=${JSON.stringify(m.slice(1))}`).join('\n')
              : 'No matches found.'
          }`,
        };
      } catch (e: unknown) {
        return { output: `RegExp Syntax Error: ${e instanceof Error ? e.message : 'Invalid pattern'}` };
      }
    }

    case 'dev-url-querystring-deep-parser': {
      try {
        const u = new URL(textInput.trim());
        const entries = Array.from(u.searchParams.entries());
        return {
          output: [
            `Protocol: ${u.protocol}`,
            `Host:     ${u.host}`,
            `Pathname: ${u.pathname}`,
            `Hash:     ${u.hash || '(none)'}`,
            `\nQuery Parameters (${entries.length}):`,
            ...entries.map(([k, v]) => `  ${k} = ${v}`),
          ].join('\n'),
        };
      } catch {
        return { output: 'Enter a valid full URL including https:// scheme.' };
      }
    }

    case 'dev-http-status-code-lookup-mock': {
      const codes: Record<string, string> = {
        '200': '200 OK — Request succeeded normally.',
        '201': '201 Created — Resource created cleanly.',
        '204': '204 No Content — Success with empty response body.',
        '301': '301 Moved Permanently — Permanent canonical redirect.',
        '304': '304 Not Modified — Cached ETag/Last-Modified valid.',
        '400': '400 Bad Request — Malformed syntax or validation failure.',
        '401': '401 Unauthorized — Missing or invalid authentication.',
        '403': '403 Forbidden — Authenticated but lacking permissions.',
        '404': '404 Not Found — Resource path does not exist.',
        '409': '409 Conflict — State conflict (e.g. duplicate key).',
        '422': '422 Unprocessable Content — Semantic validation error.',
        '429': '429 Too Many Requests — Rate limit exceeded (check Retry-After).',
        '500': '500 Internal Server Error — Unhandled server exception.',
        '502': '502 Bad Gateway — Upstream proxy received invalid response.',
        '503': '503 Service Unavailable — Temporary overload or maintenance.',
        '504': '504 Gateway Timeout — Upstream server timed out.',
      };
      const q = textInput.trim().toLowerCase();
      const hits = Object.entries(codes).filter(([k, v]) => k.includes(q) || v.toLowerCase().includes(q));
      return { output: hits.map(([, v]) => v).join('\n') || Object.values(codes).join('\n') };
    }

    case 'dev-uuid-v4-v7-bulk-generator': {
      const count = Math.max(1, Math.min(50, Number(textInput) || 10));
      const list = Array.from({ length: count }, () => (optionA === 'v4' ? crypto.randomUUID() : generateUuidV7()));
      return { output: list.join('\n') };
    }

    case 'dev-dockerfile-linter-best-practices': {
      const lines = textInput.split('\n');
      const issues: string[] = [];
      if (/FROM\s+\S+:latest/i.test(textInput) || /^FROM\s+[^:\n]+$/m.test(textInput)) {
        issues.push('[WARN] Pin explicit image digest or patch version instead of :latest.');
      }
      if (/ADD\s+(?!https?:\/\/)/im.test(textInput)) {
        issues.push('[INFO] Prefer COPY over ADD for local files unless auto-extracting archives.');
      }
      if (/COPY\s+\.\s+\./i.test(textInput) && lines.findIndex((l) => /COPY\s+package/i.test(l)) === -1) {
        issues.push('[PERF] Copy lockfiles/manifests and install dependencies before COPY . . to preserve layer cache.');
      }
      if (!/USER\s+\S+/i.test(textInput)) {
        issues.push('[SEC] Add a non-root USER instruction before CMD/ENTRYPOINT.');
      }
      return {
        output: issues.length > 0 ? `Dockerfile Audit (${issues.length} finding(s)):\n\n${issues.join('\n')}` : 'No common Dockerfile anti-patterns detected.',
      };
    }

    case 'dev-gitignore-generator-by-stack': {
      const q = textInput.toLowerCase();
      const blocks: string[] = ['# Base\n.DS_Store\n*.log\n.env\n.env.local'];
      if (q.includes('node') || q.includes('next') || q.includes('react')) blocks.push('# Node / Vite / Next\nnode_modules/\ndist/\n.next/\nout/');
      if (q.includes('python')) blocks.push('# Python\n__pycache__/\n*.py[cod]\n.venv/\nvenv/');
      if (q.includes('go')) blocks.push('# Go\nbin/\n*.exe\n*.test');
      if (q.includes('rust')) blocks.push('# Rust\ntarget/\nCargo.lock');
      if (q.includes('vscode')) blocks.push('# VS Code\n.vscode/*\n!.vscode/extensions.json');
      return { output: blocks.join('\n\n') };
    }

    case 'dev-css-box-shadow-elevation-generator': {
      const lvl = Math.max(1, Math.min(5, Number(textInput) || 3));
      const blur = lvl * 8;
      const spread = Math.max(-4, -lvl);
      const y = lvl * 4;
      const alpha = (0.06 + lvl * 0.03).toFixed(2);
      return {
        output: `/* Material / Tailwind Elevation ${lvl} */\nbox-shadow:\n  0 ${Math.round(y / 2)}px ${Math.round(blur / 2)}px rgba(15, 23, 42, 0.06),\n  0 ${y}px ${blur}px ${spread}px rgba(15, 23, 42, ${alpha});`,
      };
    }

    case 'dev-css-glassmorphism-backdrop-maker': {
      const [blurStr, opStr] = textInput.split(',').map((s) => s.trim());
      const blur = Math.max(0, Number(blurStr) || 16);
      const op = Math.max(0.05, Math.min(0.95, Number(opStr) || 0.18));
      return {
        output: `.glass-panel {\n  background: rgba(255, 255, 255, ${op});\n  backdrop-filter: blur(${blur}px);\n  -webkit-backdrop-filter: blur(${blur}px);\n  border: 1px solid rgba(255, 255, 255, ${(op + 0.12).toFixed(2)});\n  border-radius: 16px;\n}`,
      };
    }

    case 'dev-json-to-typescript-interface': {
      try {
        const parsed = JSON.parse(textInput);
        const interfaces: string[] = [];
        const inferType = (val: unknown, name: string): string => {
          if (val === null) return 'null';
          if (Array.isArray(val)) {
            if (val.length === 0) return 'unknown[]';
            const inner = inferType(val[0], `${name}Item`);
            return `${inner}[]`;
          }
          if (typeof val === 'object') {
            const ifaceName = name.charAt(0).toUpperCase() + name.slice(1);
            const entries = Object.entries(val as Record<string, unknown>).map(
              ([k, v]) => `  ${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${inferType(v, k)};`
            );
            interfaces.push(`export interface ${ifaceName} {\n${entries.join('\n')}\n}`);
            return ifaceName;
          }
          return typeof val;
        };
        inferType(parsed, 'RootObject');
        return { output: interfaces.reverse().join('\n\n') };
      } catch (e: unknown) {
        return { output: `Invalid JSON: ${e instanceof Error ? e.message : 'Syntax error'}` };
      }
    }

    case 'dev-html-entity-encode-decode': {
      if (optionA === 'decode') {
        const out = textInput
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&copy;/g, '©')
          .replace(/&amp;/g, '&');
        return { output: out };
      }
      return {
        output: textInput
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;'),
      };
    }

    case 'dev-yaml-to-json-json-to-yaml': {
      const trimmed = textInput.trim();
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          const obj = JSON.parse(trimmed);
          const toYaml = (val: unknown, indent = 0): string => {
            const pad = ' '.repeat(indent);
            if (Array.isArray(val)) return val.map((item) => `${pad}- ${typeof item === 'object' ? '\n' + toYaml(item, indent + 2) : String(item)}`).join('\n');
            if (val && typeof val === 'object') {
              return Object.entries(val as Record<string, unknown>)
                .map(([k, v]) => (typeof v === 'object' && v !== null ? `${pad}${k}:\n${toYaml(v, indent + 2)}` : `${pad}${k}: ${v}`))
                .join('\n');
            }
            return `${pad}${String(val)}`;
          };
          return { output: toYaml(obj) };
        } catch (e: unknown) {
          return { output: `Invalid JSON: ${e instanceof Error ? e.message : 'Error'}` };
        }
      }
      // Simple YAML key: value & dash list parser
      const result: Record<string, unknown> = {};
      let activeKey: string | null = null;
      for (const line of trimmed.split('\n')) {
        if (!line.trim() || line.trim().startsWith('#')) continue;
        const listMatch = line.match(/^\s*-\s+(.*)$/);
        if (listMatch && activeKey) {
          if (!Array.isArray(result[activeKey])) result[activeKey] = [];
          (result[activeKey] as unknown[]).push(listMatch[1].trim());
          continue;
        }
        const kv = line.match(/^\s*([^:]+):\s*(.*)$/);
        if (kv) {
          const k = kv[1].trim();
          const v = kv[2].trim();
          activeKey = k;
          if (!v) {
            result[k] = [];
          } else if (v === 'true' || v === 'false') {
            result[k] = v === 'true';
          } else if (/^-?\d+(\.\d+)?$/.test(v)) {
            result[k] = Number(v);
          } else {
            result[k] = v.replace(/^["']|["']$/g, '');
          }
        }
      }
      return { output: JSON.stringify(result, null, 2) };
    }

    case 'dev-semver-version-bump-calculator': {
      const m = textInput.trim().replace(/^v/, '').match(/^(\d+)\.(\d+)\.(\d+)(?:-([\w.]+))?/);
      if (!m) return { output: 'Invalid SemVer string. Expected format: MAJOR.MINOR.PATCH (e.g. 2.4.9).' };
      const [, majS, minS, patS] = m;
      const maj = Number(majS), min = Number(minS), pat = Number(patS);
      const next =
        optionA === 'major'
          ? `${maj + 1}.0.0`
          : optionA === 'minor'
          ? `${maj}.${min + 1}.0`
          : optionA === 'prerelease'
          ? `${maj}.${min}.${pat + 1}-rc.0`
          : `${maj}.${min}.${pat + 1}`;
      return {
        output: `Current Version: v${maj}.${min}.${pat}\nNext (${optionA}): v${next}\nCompatible Caret Range: ^${next}`,
      };
    }

    case 'dev-svg-path-optimizer-minifier': {
      const optimized = textInput
        .replace(/(\d+\.\d{2})\d+/g, '$1')
        .replace(/\s+/g, ' ')
        .replace(/\s*([MLHVCSQTAZmlhvcsqtaz,])\s*/g, '$1')
        .trim();
      const saved = textInput.length - optimized.length;
      return {
        output: `Original: ${textInput.length} chars -> Minified: ${optimized.length} chars (saved ${saved} bytes)\n\n${optimized}`,
      };
    }

    case 'dev-ip-subnet-cidr-range-calculator': {
      const [ipStr, prefixStr = '24'] = textInput.trim().split('/');
      const octets = ipStr.split('.').map(Number);
      const prefix = Number(prefixStr);
      if (octets.length !== 4 || octets.some((o) => Number.isNaN(o) || o < 0 || o > 255) || Number.isNaN(prefix) || prefix < 0 || prefix > 32) {
        return { output: 'Invalid IPv4 CIDR notation. Example: 192.168.10.25/24' };
      }
      const ipInt = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
      const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
      const network = (ipInt & mask) >>> 0;
      const broadcast = (network | (~mask >>> 0)) >>> 0;
      const fmt = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
      const totalIps = 2 ** (32 - prefix);
      const usable = prefix >= 31 ? totalIps : Math.max(0, totalIps - 2);
      return {
        output: [
          `CIDR:          ${ipStr}/${prefix}`,
          `Netmask:       ${fmt(mask)}`,
          `Network ID:    ${fmt(network)}`,
          `Broadcast:     ${fmt(broadcast)}`,
          `First Host:    ${prefix >= 31 ? fmt(network) : fmt(network + 1)}`,
          `Last Host:     ${prefix >= 31 ? fmt(broadcast) : fmt(broadcast - 1)}`,
          `Usable Hosts:  ${usable.toLocaleString()}`,
        ].join('\n'),
      };
    }

    case 'dev-user-agent-string-analyzer': {
      const ua = textInput;
      const isBot = /bot|crawler|spider|headless|lighthouse/i.test(ua);
      const browser =
        /Edg\/([\d.]+)/.exec(ua)?.[0] ||
        /Chrome\/([\d.]+)/.exec(ua)?.[0] ||
        /Firefox\/([\d.]+)/.exec(ua)?.[0] ||
        /Version\/([\d.]+).*Safari/.exec(ua)?.[0] ||
        'Unknown Browser';
      const os = /Windows NT ([\d.]+)/.test(ua)
        ? 'Windows'
        : /Mac OS X/.test(ua)
        ? 'macOS'
        : /Android/.test(ua)
        ? 'Android'
        : /iPhone|iPad/.test(ua)
        ? 'iOS'
        : /Linux/.test(ua)
        ? 'Linux'
        : 'Other';
      const mobile = /Mobile|Android|iPhone/i.test(ua);
      return {
        output: `Detected Browser: ${browser}\nOperating System: ${os}\nDevice Class: ${mobile ? 'Mobile' : 'Desktop'}\nAutomated Crawler Flag: ${isBot ? 'Yes' : 'No'}`,
      };
    }

    case 'dev-css-clamp-fluid-typography': {
      const [minPx = 16, maxPx = 40, minVw = 360, maxVw = 1280] = textInput.split(',').map((s) => Number(s.trim()));
      const slope = (maxPx - minPx) / Math.max(1, maxVw - minVw);
      const yAxis = -minVw * slope + minPx;
      const clampExpr = `clamp(${(minPx / 16).toFixed(3)}rem, ${(yAxis / 16).toFixed(4)}rem + ${(slope * 100).toFixed(4)}vw, ${(maxPx / 16).toFixed(3)}rem)`;
      return { output: `font-size: ${clampExpr};` };
    }

    default:
      return { output: textInput };
  }
}
