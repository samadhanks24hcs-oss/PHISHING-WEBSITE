import JSZip from 'jszip';
import {
  DetectionIndicator,
  FileAnalysisResult,
  FileArchiveEntry,
  FileInspectionCoverage,
  FileRiskLevel,
} from './types';

export const MAX_ATTACHMENT_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export const ATTACHMENT_DISCLAIMER =
  'PhishGuard performs local heuristic file analysis. It is not a full antivirus engine and cannot guarantee malware detection or certify that a file is safe.';

const EXECUTABLE_EXTS = new Set([
  'exe',
  'scr',
  'com',
  'pif',
  'bat',
  'cmd',
  'msi',
  'msp',
  'dll',
  'cpl',
  'sys',
  'drv',
  'ocx',
  'jar',
  'app',
  'dmg',
  'pkg',
  'deb',
  'rpm',
  'iso',
  'img',
  'vhd',
  'vhdx',
]);

const SHORTCUT_EXTS = new Set(['lnk', 'url', 'scf']);

const SCRIPT_EXTS = new Set([
  'js',
  'jse',
  'vbs',
  'vbe',
  'ps1',
  'psm1',
  'psd1',
  'wsf',
  'wsh',
  'hta',
  'py',
  'sh',
  'bash',
  'html',
  'htm',
  'svg',
]);

const MACRO_OFFICE_EXTS = new Set([
  'docm',
  'xlsm',
  'pptm',
  'dotm',
  'xltm',
  'potm',
  'xlam',
  'ppam',
]);

const OOXML_SAFE_EXTS = new Set(['docx', 'xlsx', 'pptx', 'dotx', 'xltx', 'potx']);

const LEGACY_OFFICE_EXTS = new Set(['doc', 'xls', 'ppt', 'dot', 'xlt', 'pot']);

const ARCHIVE_EXTS = new Set(['zip', 'rar', '7z', 'gz', 'tgz', 'tar', 'cab', 'xz', 'bz2']);

const IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'ico']);

const DECOY_EXTENSIONS = new Set([
  'pdf',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'ppt',
  'pptx',
  'txt',
  'csv',
  'jpg',
  'jpeg',
  'png',
  'gif',
  'rtf',
]);

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function sanitizeDisplayFilename(rawName: string): string {
  // Strip ASCII control chars and Unicode bidirectional override chars for safe display
  const stripped = rawName
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[\u202A-\u202E\u2066-\u2069]/g, '[BIDI]')
    .trim();
  return stripped || 'unnamed-attachment';
}

function getExtensionChain(fileName: string): string[] {
  const baseName = fileName.split(/[\\/]/).pop() || fileName;
  const parts = baseName.split('.');
  if (parts.length <= 1) return [];
  return parts
    .slice(1)
    .map((p) => p.trim().toLowerCase())
    .filter((p) => p.length > 0 && p.length <= 12);
}

export async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi?.subtle) {
    throw new Error('Web Crypto API is unavailable in this browser environment.');
  }
  const digest = await cryptoApi.subtle.digest('SHA-256', buffer);
  const hashBytes = new Uint8Array(digest);
  return Array.from(hashBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

interface SignatureInfo {
  id:
    | 'pe-exe'
    | 'elf'
    | 'macho'
    | 'pdf'
    | 'zip-container'
    | 'ole2'
    | 'jpeg'
    | 'png'
    | 'gif'
    | 'webp'
    | 'rar'
    | '7z'
    | 'gzip'
    | 'lnk'
    | 'text'
    | 'unknown';
  label: string;
  category: string;
}

function matchesPrefix(bytes: Uint8Array, prefix: number[]): boolean {
  if (bytes.length < prefix.length) return false;
  for (let i = 0; i < prefix.length; i += 1) {
    if (bytes[i] !== prefix[i]) return false;
  }
  return true;
}

function isLikelyPlainText(bytes: Uint8Array): boolean {
  if (bytes.length === 0) return false;
  const sampleLen = Math.min(bytes.length, 4096);
  let printable = 0;
  for (let i = 0; i < sampleLen; i += 1) {
    const b = bytes[i];
    if (b === 0) return false; // Null byte strongly indicates binary
    if (b === 9 || b === 10 || b === 13 || (b >= 32 && b <= 126) || b >= 128) {
      printable += 1;
    }
  }
  return printable / sampleLen >= 0.92;
}

function detectMagicSignature(bytes: Uint8Array): SignatureInfo {
  if (matchesPrefix(bytes, [0x4d, 0x5a])) {
    return {
      id: 'pe-exe',
      label: 'MZ (Windows PE Executable / DLL / SCR)',
      category: 'Executable Binary',
    };
  }
  if (matchesPrefix(bytes, [0x7f, 0x45, 0x4c, 0x46])) {
    return {
      id: 'elf',
      label: 'ELF (Linux / Unix Executable Binary)',
      category: 'Executable Binary',
    };
  }
  if (
    matchesPrefix(bytes, [0xcf, 0xfa, 0xed, 0xfe]) ||
    matchesPrefix(bytes, [0xfe, 0xed, 0xfa, 0xcf]) ||
    matchesPrefix(bytes, [0xca, 0xfe, 0xba, 0xbe])
  ) {
    return {
      id: 'macho',
      label: 'Mach-O (macOS Executable Binary)',
      category: 'Executable Binary',
    };
  }
  if (matchesPrefix(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return {
      id: 'pdf',
      label: '%PDF- (Portable Document Format)',
      category: 'PDF Document',
    };
  }
  if (
    matchesPrefix(bytes, [0x50, 0x4b, 0x03, 0x04]) ||
    matchesPrefix(bytes, [0x50, 0x4b, 0x05, 0x06]) ||
    matchesPrefix(bytes, [0x50, 0x4b, 0x07, 0x08])
  ) {
    return {
      id: 'zip-container',
      label: 'PK (ZIP / OOXML Container)',
      category: 'Archive or Office Container',
    };
  }
  if (matchesPrefix(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
    return {
      id: 'ole2',
      label: 'OLE2 Compound File (Legacy Office / MSI)',
      category: 'Legacy OLE2 Container',
    };
  }
  if (matchesPrefix(bytes, [0xff, 0xd8, 0xff])) {
    return {
      id: 'jpeg',
      label: 'FF D8 FF (JPEG Image)',
      category: 'Image File',
    };
  }
  if (matchesPrefix(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return {
      id: 'png',
      label: '89 50 4E 47 (PNG Image)',
      category: 'Image File',
    };
  }
  if (matchesPrefix(bytes, [0x47, 0x49, 0x46, 0x38])) {
    return {
      id: 'gif',
      label: 'GIF8 (GIF Image)',
      category: 'Image File',
    };
  }
  if (
    bytes.length >= 12 &&
    matchesPrefix(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return {
      id: 'webp',
      label: 'RIFF WEBP (WebP Image)',
      category: 'Image File',
    };
  }
  if (matchesPrefix(bytes, [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07])) {
    return {
      id: 'rar',
      label: 'Rar! (RAR Archive)',
      category: 'Archive File',
    };
  }
  if (matchesPrefix(bytes, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c])) {
    return {
      id: '7z',
      label: '37 7A BC AF (7-Zip Archive)',
      category: 'Archive File',
    };
  }
  if (matchesPrefix(bytes, [0x1f, 0x8b, 0x08])) {
    return {
      id: 'gzip',
      label: '1F 8B (GZIP Compressed Stream)',
      category: 'Archive File',
    };
  }
  if (matchesPrefix(bytes, [0x4c, 0x00, 0x00, 0x00, 0x01, 0x14, 0x02, 0x00])) {
    return {
      id: 'lnk',
      label: 'Windows Shell Link (.lnk Shortcut)',
      category: 'Shortcut File',
    };
  }
  if (isLikelyPlainText(bytes)) {
    return {
      id: 'text',
      label: 'UTF-8 / ASCII Text Stream',
      category: 'Text or Script File',
    };
  }
  return {
    id: 'unknown',
    label: 'Unrecognized Binary Header',
    category: 'Unknown Binary Format',
  };
}

function classifyFileRisk(score: number): FileRiskLevel {
  if (score >= 80) return 'Critical Risk';
  if (score >= 60) return 'High Risk';
  if (score >= 35) return 'Medium Risk';
  if (score >= 15) return 'Low Risk';
  return 'Safe-looking';
}

function decodeTextSlice(bytes: Uint8Array, maxBytes = 512 * 1024): string {
  const slice = bytes.subarray(0, Math.min(bytes.length, maxBytes));
  return new TextDecoder('utf-8', { fatal: false }).decode(slice);
}

function decodeLatin1Slice(bytes: Uint8Array, maxBytes = 1024 * 1024): string {
  const slice = bytes.subarray(0, Math.min(bytes.length, maxBytes));
  let out = '';
  for (let i = 0; i < slice.length; i += 1) {
    out += String.fromCharCode(slice[i]);
  }
  return out;
}

export interface AnalyzeAttachmentInput {
  fileName: string;
  mimeType: string;
  buffer: ArrayBuffer;
  isSimulatedSample?: boolean;
  sampleLabel?: string;
  onProgress?: (percent: number, stage: string) => void;
}

export async function analyzeAttachmentFile(
  input: AnalyzeAttachmentInput
): Promise<FileAnalysisResult> {
  const {
    fileName,
    mimeType,
    buffer,
    isSimulatedSample = false,
    sampleLabel,
    onProgress,
  } = input;

  if (buffer.byteLength > MAX_ATTACHMENT_SIZE_BYTES) {
    throw new Error('File exceeds the 20 MB maximum browser analysis limit.');
  }

  onProgress?.(20, 'Reading file header & calculating SHA-256 fingerprint...');
  const sha256Hash = await computeSha256Hex(buffer);

  onProgress?.(45, 'Inspecting magic bytes, extension & MIME consistency...');
  const bytes = new Uint8Array(buffer);
  const sanitizedName = sanitizeDisplayFilename(fileName);
  const extChain = getExtensionChain(fileName);
  const finalExt = extChain.length > 0 ? extChain[extChain.length - 1] : '';
  const declaredMime = mimeType.trim() || 'application/octet-stream (unspecified)';
  const sig = detectMagicSignature(bytes);

  const indicators: DetectionIndicator[] = [];
  const characteristics: string[] = [];
  let archiveEntries: FileArchiveEntry[] | undefined;
  let detectedCategory = sig.category;
  let inspectionCoverage: FileInspectionCoverage = 'Header & Signature Inspection Only';
  let inspectionLimitationNote: string | undefined;

  const addIndicator = (ind: DetectionIndicator) => {
    if (!indicators.some((existing) => existing.id === ind.id)) {
      indicators.push(ind);
    }
  };

  characteristics.push(`Magic Signature: ${sig.label}`);
  characteristics.push(`Declared Extension: ${finalExt ? `.${finalExt}` : '(none)'}`);
  characteristics.push(`Declared MIME Type: ${declaredMime}`);

  // 1. Filename deception & extension checks
  const hasBidiOverride = /[\u202A-\u202E\u2066-\u2069]/.test(fileName);
  if (hasBidiOverride) {
    addIndicator({
      id: 'file-bidi-spoof',
      category: 'Filename Deception',
      title: 'Unicode bidirectional override character in filename',
      severity: 'high',
      points: 38,
      evidence: sanitizedName,
      explanation:
        'Right-to-Left Override (RLO) characters can visually reverse a filename so a dangerous extension appears as a harmless document extension.',
    });
  }

  const hasSpacePadding = /\s{4,}\.[a-z0-9]{1,10}$/i.test(fileName);
  if (hasSpacePadding) {
    addIndicator({
      id: 'file-space-padding',
      category: 'Filename Deception',
      title: 'Excessive whitespace padding before file extension',
      severity: 'medium',
      points: 24,
      evidence: sanitizedName,
      explanation:
        'Attackers pad filenames with many spaces so narrow email clients truncate and hide the true executable or script extension.',
    });
  }

  if (extChain.length >= 2) {
    const priorExts = extChain.slice(0, -1);
    const hasDecoyPrior = priorExts.some((e) => DECOY_EXTENSIONS.has(e));
    const finalIsRisky =
      EXECUTABLE_EXTS.has(finalExt) ||
      SCRIPT_EXTS.has(finalExt) ||
      SHORTCUT_EXTS.has(finalExt) ||
      MACRO_OFFICE_EXTS.has(finalExt) ||
      ARCHIVE_EXTS.has(finalExt);

    if (hasDecoyPrior && finalIsRisky) {
      addIndicator({
        id: 'file-double-extension',
        category: 'Double Extension',
        title: `Disguised double extension (.${priorExts[priorExts.length - 1]}.${finalExt})`,
        severity: 'high',
        points: 35,
        evidence: sanitizedName,
        explanation:
          'A harmless document/image extension is placed before an executable or script extension to trick users who only glance at the first extension.',
      });
    } else if (finalIsRisky) {
      addIndicator({
        id: 'file-multi-ext-risky',
        category: 'Extension Pattern',
        title: `Multiple extensions ending in .${finalExt}`,
        severity: 'medium',
        points: 18,
        evidence: sanitizedName,
        explanation:
          'Stacked extensions ending in a runnable or archive type warrant verification before opening.',
      });
    }
  }

  if (EXECUTABLE_EXTS.has(finalExt)) {
    addIndicator({
      id: 'file-exec-ext',
      category: 'Executable Format',
      title: `Executable / installer file extension (.${finalExt})`,
      severity: 'high',
      points: 38,
      evidence: `.${finalExt}`,
      explanation:
        'Email attachments carrying executable or disk-image extensions can run native code directly on a device and are routinely blocked by mail gateways.',
    });
  } else if (SHORTCUT_EXTS.has(finalExt)) {
    addIndicator({
      id: 'file-shortcut-ext',
      category: 'Shortcut Payload',
      title: `Shortcut file extension (.${finalExt})`,
      severity: 'high',
      points: 34,
      evidence: `.${finalExt}`,
      explanation:
        'Windows shortcut (.lnk/.url) attachments can silently invoke PowerShell, cmd.exe, or remote SMB payloads when clicked.',
    });
  } else if (SCRIPT_EXTS.has(finalExt)) {
    const isHtmlOrSvg = finalExt === 'html' || finalExt === 'htm' || finalExt === 'svg';
    addIndicator({
      id: 'file-script-ext',
      category: 'Script Format',
      title: isHtmlOrSvg
        ? `Active web/markup attachment (.${finalExt})`
        : `Executable script attachment (.${finalExt})`,
      severity: isHtmlOrSvg ? 'medium' : 'high',
      points: isHtmlOrSvg ? 20 : 34,
      evidence: `.${finalExt}`,
      explanation: isHtmlOrSvg
        ? 'HTML and SVG attachments can render offline phishing login forms or execute browser scripts when opened.'
        : 'Script files (.js, .vbs, .ps1, .hta) execute commands directly through OS script interpreters.',
    });
  } else if (MACRO_OFFICE_EXTS.has(finalExt)) {
    addIndicator({
      id: 'file-macro-ext',
      category: 'Macro-Enabled Office',
      title: `Macro-enabled Office document extension (.${finalExt})`,
      severity: 'medium',
      points: 26,
      evidence: `.${finalExt}`,
      explanation:
        'Macro-enabled Office files can store VBA automation scripts frequently abused to download secondary payloads if macros are enabled.',
    });
  }

  // 2. Signature vs Extension & MIME Mismatch Checks
  const sigIsExecutable = sig.id === 'pe-exe' || sig.id === 'elf' || sig.id === 'macho';
  if (sigIsExecutable && !EXECUTABLE_EXTS.has(finalExt)) {
    addIndicator({
      id: 'file-sig-exec-mismatch',
      category: 'Signature Mismatch',
      title: `File disguised as .${finalExt || 'unknown'} contains executable binary header`,
      severity: 'high',
      points: 46,
      evidence: `Extension: .${finalExt || '(none)'} vs Signature: ${sig.label}`,
      explanation:
        'Magic bytes reveal a compiled executable binary even though the filename claims a non-executable format. This is a strong masquerading indicator.',
    });
  } else if (sigIsExecutable && EXECUTABLE_EXTS.has(finalExt)) {
    characteristics.push('Binary Executable Signature Confirmed (Static header inspection only)');
  }

  if (sig.id === 'lnk' && finalExt !== 'lnk') {
    addIndicator({
      id: 'file-sig-lnk-mismatch',
      category: 'Signature Mismatch',
      title: 'File carries Windows Shortcut (.lnk) magic bytes under another extension',
      severity: 'high',
      points: 38,
      evidence: `Extension: .${finalExt || '(none)'} vs Signature: ${sig.label}`,
      explanation:
        'The binary header matches a Windows Shell Link shortcut despite the misleading filename extension.',
    });
  }

  if (finalExt === 'pdf' && sig.id !== 'pdf') {
    addIndicator({
      id: 'file-pdf-mismatch',
      category: 'Extension Mismatch',
      title: 'File claims .pdf extension without valid %PDF- signature',
      severity: 'medium',
      points: 25,
      evidence: `Expected %PDF-, detected ${sig.label}`,
      explanation:
        'Legitimate PDF files begin with the %PDF- header. A missing header suggests a renamed file or malformed document.',
    });
  }

  if (IMAGE_EXTS.has(finalExt)) {
    const matchesImageSig =
      ((finalExt === 'jpg' || finalExt === 'jpeg') && sig.id === 'jpeg') ||
      (finalExt === 'png' && sig.id === 'png') ||
      (finalExt === 'gif' && sig.id === 'gif') ||
      (finalExt === 'webp' && sig.id === 'webp') ||
      finalExt === 'bmp' ||
      finalExt === 'ico';
    if (!matchesImageSig && !sigIsExecutable) {
      addIndicator({
        id: 'file-image-mismatch',
        category: 'Extension Mismatch',
        title: `Image extension (.${finalExt}) does not match actual file signature`,
        severity: 'medium',
        points: 24,
        evidence: `Extension: .${finalExt} vs Signature: ${sig.label}`,
        explanation:
          'The file contents do not start with the magic bytes expected for this image format.',
      });
    }
  }

  if (OOXML_SAFE_EXTS.has(finalExt) && sig.id !== 'zip-container') {
    addIndicator({
      id: 'file-ooxml-mismatch',
      category: 'Extension Mismatch',
      title: `Modern Office file (.${finalExt}) lacks ZIP/OOXML container signature`,
      severity: 'medium',
      points: 22,
      evidence: `Expected PK container, detected ${sig.label}`,
      explanation:
        'Modern .docx/.xlsx/.pptx files are ZIP-based OOXML packages. A non-ZIP signature indicates tampering, corruption, or a misnamed file.',
    });
  }

  // Declared MIME vs signature mismatch
  const lowerMime = mimeType.toLowerCase();
  if (lowerMime.startsWith('image/') && !['jpeg', 'png', 'gif', 'webp'].includes(sig.id) && finalExt !== 'svg') {
    if (!sigIsExecutable) {
      addIndicator({
        id: 'file-mime-image-mismatch',
        category: 'MIME Mismatch',
        title: 'Declared image MIME type contradicts binary header',
        severity: 'medium',
        points: 18,
        evidence: `MIME: ${declaredMime} vs Signature: ${sig.label}`,
        explanation: 'MIME types supplied by senders or browsers can be spoofed or mislabeled.',
      });
    }
  } else if (lowerMime === 'application/pdf' && sig.id !== 'pdf') {
    addIndicator({
      id: 'file-mime-pdf-mismatch',
      category: 'MIME Mismatch',
      title: 'Declared application/pdf MIME type contradicts actual file bytes',
      severity: 'medium',
      points: 20,
      evidence: `MIME: ${declaredMime} vs Signature: ${sig.label}`,
      explanation: 'Do not rely on declared MIME headers alone to validate attachment safety.',
    });
  }

  onProgress?.(70, 'Running deep static structure & payload inspection...');

  // 3A. PDF Static Inspection
  if (sig.id === 'pdf' || finalExt === 'pdf') {
    const pdfText = decodeLatin1Slice(bytes, 2 * 1024 * 1024);
    if (sig.id === 'pdf') {
      inspectionCoverage = 'Full Static Inspection';
      characteristics.push('PDF Structure Inspected Statically (Zero Script Execution)');
    }

    if (/\/JavaScript\b|\/JS\b/i.test(pdfText)) {
      addIndicator({
        id: 'file-pdf-js',
        category: 'PDF Active Content',
        title: 'PDF contains embedded /JavaScript or /JS actions',
        severity: 'high',
        points: 35,
        evidence: '/JavaScript or /JS dictionary token detected',
        explanation:
          'PDF files with embedded JavaScript can exploit viewer bugs or trigger deceptive prompts.',
      });
    }

    if (/\/OpenAction\b|\/AA\b/i.test(pdfText)) {
      addIndicator({
        id: 'file-pdf-autoaction',
        category: 'PDF Auto-Action',
        title: 'PDF defines automatic trigger (/OpenAction or /AA)',
        severity: 'medium',
        points: 22,
        evidence: '/OpenAction or /AA entry detected',
        explanation:
          'Automatic actions execute immediately when a PDF is opened or a page is viewed.',
      });
    }

    if (/\/Launch\b/i.test(pdfText)) {
      addIndicator({
        id: 'file-pdf-launch',
        category: 'PDF Launch Action',
        title: 'PDF contains /Launch command trigger',
        severity: 'high',
        points: 36,
        evidence: '/Launch action token detected',
        explanation:
          '/Launch actions attempt to spawn external programs or shell commands from within a PDF.',
      });
    }

    if (/\/EmbeddedFile\b|\/EmbeddedFiles\b|\/RichMedia\b/i.test(pdfText)) {
      addIndicator({
        id: 'file-pdf-embedded',
        category: 'PDF Embedded Payload',
        title: 'PDF embeds hidden files or rich media containers',
        severity: 'medium',
        points: 20,
        evidence: '/EmbeddedFiles or /RichMedia detected',
        explanation:
          'Phishing PDFs sometimes conceal secondary payloads inside embedded file streams.',
      });
    }

    if (/\/XFA\b/i.test(pdfText)) {
      addIndicator({
        id: 'file-pdf-xfa',
        category: 'PDF Form Script',
        title: 'PDF uses XFA dynamic XML forms',
        severity: 'low',
        points: 12,
        evidence: '/XFA form dictionary detected',
        explanation: 'XFA forms allow dynamic scripting inside compatible PDF viewers.',
      });
    }

    const uriMatches = pdfText.match(/\/URI\s*\((https?:\/\/[^)\s]{4,120})\)/gi) || [];
    if (uriMatches.length > 0) {
      characteristics.push(`External PDF URI References Found: ${uriMatches.length}`);
      if (uriMatches.length >= 1) {
        addIndicator({
          id: 'file-pdf-uris',
          category: 'PDF External Links',
          title: `PDF embeds ${uriMatches.length} external HTTP/HTTPS link(s)`,
          severity: 'low',
          points: 10,
          evidence: uriMatches.slice(0, 3).join(', '),
          explanation:
            'Phishing campaigns frequently wrap malicious links inside seemingly harmless PDF invoices so email link scanners miss them.',
        });
      }
    }

    if (sig.id === 'pdf' && !/%%EOF\s*$/i.test(pdfText.slice(-2048))) {
      addIndicator({
        id: 'file-pdf-eof',
        category: 'Malformed Structure',
        title: 'PDF lacks standard %%EOF trailer at end of file',
        severity: 'low',
        points: 10,
        evidence: 'Missing %%EOF marker in trailing 2 KB',
        explanation:
          'Truncated or appended bytes after %%EOF can indicate file corruption or trailing payload smuggling.',
      });
    }
  }

  // 3B. ZIP & OOXML Container Static Inspection (In-Memory Only)
  if (sig.id === 'zip-container') {
    try {
      const zip = await JSZip.loadAsync(buffer);
      const entryNames = Object.keys(zip.files);
      const isOoxml = entryNames.some((n) => n === '[Content_Types].xml');

      if (isOoxml) {
        detectedCategory = 'Microsoft OOXML Document';
        inspectionCoverage = 'Full Static Inspection';
        characteristics.push(`OOXML Package Entries Inspected: ${entryNames.length}`);

        const macroEntries = entryNames.filter((n) => /vbaProject\.bin$/i.test(n));
        if (macroEntries.length > 0) {
          addIndicator({
            id: 'file-ooxml-vba',
            category: 'Embedded VBA Macro',
            title: 'Office document contains embedded VBA macro binary (vbaProject.bin)',
            severity: 'high',
            points: 38,
            evidence: macroEntries.join(', '),
            explanation:
              'Embedded VBA macros can run automated code when a user clicks "Enable Content" in Word, Excel, or PowerPoint.',
          });
        }

        const activeXEntries = entryNames.filter((n) => /activeX\//i.test(n));
        if (activeXEntries.length > 0) {
          addIndicator({
            id: 'file-ooxml-activex',
            category: 'Embedded ActiveX',
            title: 'Office document contains ActiveX control definitions',
            severity: 'medium',
            points: 22,
            evidence: activeXEntries.slice(0, 3).join(', '),
            explanation: 'ActiveX components inside Office files expand attack surface.',
          });
        }

        const oleEmbeddings = entryNames.filter((n) => /\/embeddings\//i.test(n));
        if (oleEmbeddings.length > 0) {
          addIndicator({
            id: 'file-ooxml-embeddings',
            category: 'Embedded OLE Object',
            title: `Office document embeds ${oleEmbeddings.length} external/OLE object(s)`,
            severity: 'medium',
            points: 20,
            evidence: oleEmbeddings.slice(0, 3).join(', '),
            explanation:
              'Embedded OLE packages inside Office documents can disguise scripts or executables as icons.',
          });
        }

        // Check .rels files for External HTTP targets (remote template injection)
        const relFiles = entryNames.filter((n) => n.endsWith('.rels')).slice(0, 25);
        for (const relName of relFiles) {
          const relObj = zip.files[relName];
          if (!relObj || relObj.dir) continue;
          const relText = await relObj.async('string');
          if (/TargetMode\s*=\s*["']External["']/i.test(relText) && /https?:\/\//i.test(relText)) {
            const urlMatch = relText.match(/Target\s*=\s*["'](https?:\/\/[^"']+)["']/i);
            addIndicator({
              id: 'file-ooxml-external-rel',
              category: 'Remote Template / External Link',
              title: 'Office relationship points to an external HTTP/HTTPS resource',
              severity: 'medium',
              points: 24,
              evidence: `${relName}: ${urlMatch ? urlMatch[1] : 'External TargetMode URL'}`,
              explanation:
                'Attackers use external template relationships in .docx/.xlsx files to fetch remote payloads silently when opened.',
            });
            break;
          }
        }
      } else {
        detectedCategory = 'ZIP Archive';
        inspectionCoverage = 'Container / Metadata Inspection';
        const nonDirEntries = entryNames
          .map((n) => zip.files[n])
          .filter((f) => f && !f.dir);
        characteristics.push(`ZIP Archive Entries Inspected: ${nonDirEntries.length}`);

        const parsedEntries: FileArchiveEntry[] = [];
        let riskyCount = 0;
        let nestedArchiveCount = 0;
        let encryptedCount = 0;

        for (const entry of nonDirEntries.slice(0, 200)) {
          const cleanEntryName = sanitizeDisplayFilename(entry.name);
          const entryExts = getExtensionChain(entry.name);
          const entryLastExt = entryExts.length > 0 ? entryExts[entryExts.length - 1] : '';
          const entryHasDoubleRisky =
            entryExts.length >= 2 &&
            entryExts.slice(0, -1).some((e) => DECOY_EXTENSIONS.has(e)) &&
            (EXECUTABLE_EXTS.has(entryLastExt) ||
              SCRIPT_EXTS.has(entryLastExt) ||
              SHORTCUT_EXTS.has(entryLastExt));

          let flagged = false;
          let reason: string | undefined;

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const internalData = (entry as any)._data;
          const compressedSize = typeof internalData?.compressedSize === 'number' ? internalData.compressedSize : 0;
          const uncompressedSize =
            typeof internalData?.uncompressedSize === 'number' ? internalData.uncompressedSize : 0;
          const encrypted = Boolean(internalData?.encrypted);

          if (encrypted) {
            encryptedCount += 1;
            flagged = true;
            reason = 'Encrypted entry (cannot inspect contents statically)';
          }
          if (EXECUTABLE_EXTS.has(entryLastExt) || SHORTCUT_EXTS.has(entryLastExt)) {
            riskyCount += 1;
            flagged = true;
            reason = entryHasDoubleRisky
              ? `Disguised double-extension executable (.${entryLastExt})`
              : `Embedded executable/shortcut (.${entryLastExt})`;
          } else if (SCRIPT_EXTS.has(entryLastExt) || MACRO_OFFICE_EXTS.has(entryLastExt)) {
            riskyCount += 1;
            flagged = true;
            reason = `Embedded script or macro-enabled file (.${entryLastExt})`;
          } else if (ARCHIVE_EXTS.has(entryLastExt)) {
            nestedArchiveCount += 1;
            flagged = true;
            reason = `Nested archive (.${entryLastExt})`;
          }

          parsedEntries.push({
            name: cleanEntryName,
            compressedSize,
            uncompressedSize,
            encrypted,
            flagged,
            reason,
          });
        }

        archiveEntries = parsedEntries;

        if (riskyCount > 0) {
          const flaggedNames = parsedEntries
            .filter((e) => e.flagged && !e.reason?.startsWith('Nested'))
            .slice(0, 4)
            .map((e) => e.name)
            .join(', ');
          addIndicator({
            id: 'file-zip-dangerous-entry',
            category: 'Archive Payload',
            title: `ZIP archive contains ${riskyCount} executable, script, or macro file(s)`,
            severity: 'high',
            points: 44,
            evidence: flaggedNames || `${riskyCount} risky archive member(s)`,
            explanation:
              'Archives are commonly used to bypass email attachment blockers by wrapping executables, shortcuts, or scripts inside a ZIP file.',
          });
        }

        if (nestedArchiveCount > 0) {
          addIndicator({
            id: 'file-zip-nested',
            category: 'Archive Evasion',
            title: 'ZIP contains nested archive file(s)',
            severity: 'medium',
            points: 16,
            evidence: `${nestedArchiveCount} nested archive(s)`,
            explanation:
              'Nested archives can hinder automated mail gateway inspection.',
          });
        }

        if (encryptedCount > 0) {
          addIndicator({
            id: 'file-zip-encrypted',
            category: 'Encrypted Archive',
            title: 'Archive contains encrypted entries that hide contents from scanners',
            severity: 'medium',
            points: 22,
            evidence: `${encryptedCount} encrypted entry(s)`,
            explanation:
              'Phishing emails often supply a password in the email body so encrypted ZIP payloads evade automated inspection.',
          });
        }

        if (nonDirEntries.length === 0) {
          addIndicator({
            id: 'file-zip-empty',
            category: 'Malformed Structure',
            title: 'ZIP container has zero file entries',
            severity: 'low',
            points: 10,
            evidence: '0 archived files',
            explanation: 'Empty archive containers are unusual for legitimate attachments.',
          });
        }
      }
    } catch {
      addIndicator({
        id: 'file-zip-corrupt',
        category: 'Malformed Structure',
        title: 'ZIP/OOXML archive structure could not be parsed cleanly',
        severity: 'medium',
        points: 22,
        evidence: 'Corrupted or non-standard ZIP central directory',
        explanation:
          'Malformed ZIP headers can indicate file corruption or deliberate parser evasion.',
      });
      inspectionLimitationNote =
        'Archive central directory could not be parsed cleanly inside the browser.';
    }
  }

  // 3C. Legacy OLE2 Office Container Check
  if (sig.id === 'ole2') {
    inspectionCoverage = 'Container / Metadata Inspection';
    const oleText = decodeLatin1Slice(bytes, 1024 * 1024);
    const hasVbaStream = /_VBA_PROJECT|VBA_PROJECT_CUR|\bMacros\b/i.test(oleText);
    if (hasVbaStream) {
      addIndicator({
        id: 'file-ole2-vba',
        category: 'Legacy Macro Stream',
        title: 'Legacy Office OLE2 container references VBA macro streams',
        severity: 'high',
        points: 34,
        evidence: 'OLE2 directory string contains _VBA_PROJECT / Macros',
        explanation:
          'Legacy .doc/.xls/.ppt files can embed executable VBA macros directly inside binary OLE streams.',
      });
    }
    if (LEGACY_OFFICE_EXTS.has(finalExt)) {
      inspectionLimitationNote =
        'Legacy binary Office (.doc/.xls/.ppt) OLE2 streams are inspected for macro metadata only; full binary decompression is not performed.';
    }
  }

  // 3D. Unsupported Archive Formats (.rar, .7z, .gz)
  if (sig.id === 'rar' || sig.id === '7z' || sig.id === 'gzip' || (ARCHIVE_EXTS.has(finalExt) && sig.id !== 'zip-container')) {
    inspectionCoverage = 'Header & Signature Inspection Only';
    inspectionLimitationNote =
      'Non-ZIP archive formats (.rar, .7z, .gz, .tar) cannot be enumerated statically in-browser without native decoders; treat uninspected archive contents cautiously.';
    addIndicator({
      id: 'file-archive-uninspected',
      category: 'Archive Inspection Limit',
      title: `Compressed archive (.${finalExt || sig.id}) requires extraction to inspect contents`,
      severity: 'low',
      points: 14,
      evidence: sig.label,
      explanation:
        'Non-ZIP archives cannot be statically listed in browser memory here. Never extract unexpected email archives directly.',
    });
  }

  // 3E. Static Text / Script / HTML / SVG Inspection
  if (sig.id === 'text' || SCRIPT_EXTS.has(finalExt)) {
    const textContent = decodeTextSlice(bytes);
    if (sig.id === 'text') {
      inspectionCoverage = 'Full Static Inspection';
    }

    // Check if an image/pdf/office extension actually contains HTML/script
    if (
      (IMAGE_EXTS.has(finalExt) || finalExt === 'pdf' || OOXML_SAFE_EXTS.has(finalExt)) &&
      /<!doctype\s+html|<html|<script/i.test(textContent)
    ) {
      addIndicator({
        id: 'file-html-masquerade',
        category: 'Content Masquerading',
        title: `File claiming .${finalExt} contains HTML or script markup`,
        severity: 'high',
        points: 38,
        evidence: 'Detected HTML/script tags inside non-HTML file',
        explanation:
          'Attackers disguise HTML credential-harvesting pages with document or image extensions.',
      });
    }

    if (finalExt === 'svg' || /<svg[\s>]/i.test(textContent)) {
      if (/<script\b|on(?:load|error|click)\s*=/i.test(textContent)) {
        addIndicator({
          id: 'file-svg-script',
          category: 'Active SVG Script',
          title: 'SVG vector file contains embedded JavaScript or event handlers',
          severity: 'high',
          points: 36,
          evidence: '<script> or onload/onerror handler in SVG',
          explanation:
            'Malicious SVG attachments execute JavaScript or redirect victims to phishing portals when opened in a browser.',
        });
      }
    }

    const scriptPatterns: Array<{ pattern: RegExp; label: string; pts: number }> = [
      {
        pattern: /\b(WScript\.Shell|Shell\.Application|ActiveXObject|CreateObject)\b/i,
        label: 'Windows Script Host / ActiveX execution call',
        pts: 30,
      },
      {
        pattern: /\b(powershell|Invoke-Expression|\bIEX\b|-EncodedCommand|-enc\s+[A-Za-z0-9+/=]{12,})/i,
        label: 'PowerShell execution or encoded command indicator',
        pts: 32,
      },
      {
        pattern: /\b(eval\s*\(|new\s+Function\s*\(|String\.fromCharCode\s*\(|atob\s*\()/i,
        label: 'Dynamic code evaluation or Base64/char-code obfuscation',
        pts: 24,
      },
      {
        pattern: /(<script\b|document\.write\s*\(|window\.location\s*=)/i,
        label: 'Browser script execution or redirect directive',
        pts: 18,
      },
      {
        pattern: /<form[^>]+action\s*=\s*["']https?:\/\//i,
        label: 'HTML form submitting credentials to external URL',
        pts: 24,
      },
      {
        pattern: /\b(Invoke-WebRequest|URLDownloadToFile|XMLHttpRequest|fetch\s*\(\s*['"]https?:)/i,
        label: 'Outbound network download / staging pattern',
        pts: 18,
      },
    ];

    const matchedLabels: string[] = [];
    let scriptPts = 0;
    for (const rule of scriptPatterns) {
      if (rule.pattern.test(textContent)) {
        matchedLabels.push(rule.label);
        scriptPts += rule.pts;
      }
    }

    if (matchedLabels.length > 0) {
      addIndicator({
        id: 'file-script-suspicious-patterns',
        category: 'Suspicious Script Patterns',
        title: `Static text scan flagged ${matchedLabels.length} active/obfuscated pattern(s)`,
        severity: scriptPts >= 28 ? 'high' : 'medium',
        points: Math.min(45, scriptPts),
        evidence: matchedLabels.join(' · '),
        explanation:
          'Static inspection detected script execution, obfuscation, or external submission patterns inside the text content (no code was executed).',
      });
    }
  }

  // 4. Coverage notes for executable or unknown binary formats
  if (sigIsExecutable || sig.id === 'unknown' || sig.id === 'lnk') {
    inspectionCoverage = 'Header & Signature Inspection Only';
    if (!inspectionLimitationNote) {
      inspectionLimitationNote = sigIsExecutable
        ? 'Compiled executables are inspected by magic signature, extension, and SHA-256 fingerprint only; binary machine-code disassembly and malware signature scanning are not performed in-browser.'
        : 'Unrecognized binary format cannot be deeply unpacked in-browser; only header bytes, filename rules, and SHA-256 fingerprinting were performed.';
    }
  } else if (['jpeg', 'png', 'gif', 'webp'].includes(sig.id)) {
    inspectionCoverage = 'Full Static Inspection';
    characteristics.push('Standard Image Magic Header Verified');
  }

  // Compute transparent weighted score
  const totalScore = Math.min(
    100,
    indicators.reduce((sum, item) => sum + item.points, 0)
  );
  const riskLevel = classifyFileRisk(totalScore);

  const recommendations: string[] = [];
  if (totalScore >= 60) {
    recommendations.push(
      'Do NOT open, extract, or execute this attachment on your device.'
    );
    recommendations.push(
      'Verify with the alleged sender through an independent, trusted channel (such as an official phone number) whether they intended to send an attachment.'
    );
    recommendations.push(
      'Submit the file or its SHA-256 fingerprint to your organization’s IT security team or a dedicated malware sandbox before handling.'
    );
  } else if (totalScore >= 15) {
    recommendations.push(
      'Treat this file cautiously and confirm its business context with the sender before opening.'
    );
    recommendations.push(
      'Keep Office macros disabled ("Protected View") and never enable active editing or content on unsolicited files.'
    );
  } else {
    recommendations.push(
      'No common structural red flags triggered locally, but always verify the sender and never open unexpected attachments.'
    );
    recommendations.push(
      'Remember that clean structural checks do not guarantee a file is free of hidden or zero-day threats.'
    );
  }

  onProgress?.(100, 'Local heuristic file analysis complete.');

  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `file-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    timestamp: new Date().toISOString(),
    fileName,
    sanitizedFileName: sanitizedName,
    fileSizeBytes: bytes.length,
    formattedSize: formatFileSize(bytes.length),
    declaredMimeType: declaredMime,
    declaredExtension: finalExt ? `.${finalExt}` : '(none)',
    extensionChain: extChain,
    detectedSignature: sig.label,
    detectedCategory,
    inspectionCoverage,
    inspectionLimitationNote,
    sha256Hash,
    characteristics,
    archiveEntries,
    riskScore: totalScore,
    riskLevel,
    indicators,
    recommendations,
    isSimulatedSample,
    sampleLabel,
  };
}

export interface FileSampleDefinition {
  id: string;
  label: string;
  description: string;
  fileName: string;
  mimeType: string;
  buildBytes: () => Promise<ArrayBuffer>;
}

function asciiToBuffer(text: string): ArrayBuffer {
  const encoded = new TextEncoder().encode(text);
  return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength);
}

// Valid 1x1 transparent PNG bytes (harmless synthetic image)
const SYNTHETIC_1X1_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
  0x42, 0x60, 0x82,
]);

export const FILE_TEST_SAMPLES: FileSampleDefinition[] = [
  {
    id: 'sample-pdf',
    label: 'Normal PDF',
    description: 'Harmless synthetic PDF document with clean %PDF-1.4 header and %%EOF trailer.',
    fileName: 'quarterly_summary_2026.pdf',
    mimeType: 'application/pdf',
    buildBytes: async () =>
      asciiToBuffer(
        '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Count 0 >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n'
      ),
  },
  {
    id: 'sample-image',
    label: 'Normal Image',
    description: 'Harmless synthetic 1x1 PNG image with valid PNG magic bytes.',
    fileName: 'company_logo.png',
    mimeType: 'image/png',
    buildBytes: async () => SYNTHETIC_1X1_PNG.buffer.slice(0),
  },
  {
    id: 'sample-exe',
    label: 'Executable File',
    description: 'Harmless synthetic file with an MZ header simulating an executable attachment.',
    fileName: 'security_update_installer.exe',
    mimeType: 'application/x-msdownload',
    buildBytes: async () =>
      asciiToBuffer(
        'MZ\x90\x00SYNTHETIC_EDUCATIONAL_SAMPLE_NOT_REAL_EXECUTABLE_CODE_PHISHGUARD_DEMO'
      ),
  },
  {
    id: 'sample-double-ext',
    label: 'Double Extension',
    description: 'Harmless synthetic invoice.pdf.exe file demonstrating deceptive double extensions.',
    fileName: 'invoice_88412.pdf.exe',
    mimeType: 'application/pdf',
    buildBytes: async () =>
      asciiToBuffer(
        'MZ\x90\x00SYNTHETIC_EDUCATIONAL_DOUBLE_EXTENSION_SAMPLE_NOT_REAL_EXECUTABLE'
      ),
  },
  {
    id: 'sample-macro-doc',
    label: 'Macro Document',
    description: 'Harmless synthetic .xlsm OOXML ZIP containing a dummy xl/vbaProject.bin marker.',
    fileName: 'budget_forecast_2026.xlsm',
    mimeType: 'application/vnd.ms-excel.sheet.macroEnabled.12',
    buildBytes: async () => {
      const zip = new JSZip();
      zip.file(
        '[Content_Types].xml',
        '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"></Types>'
      );
      zip.file('xl/workbook.xml', '<workbook/>');
      zip.file('xl/vbaProject.bin', 'SYNTHETIC_HARMLESS_VBA_MARKER_NO_CODE');
      return zip.generateAsync({ type: 'arraybuffer' });
    },
  },
  {
    id: 'sample-script',
    label: 'Script File',
    description: 'Harmless plain-text .js simulation containing static obfuscation/shell keywords.',
    fileName: 'payment_confirmation.js',
    mimeType: 'application/javascript',
    buildBytes: async () =>
      asciiToBuffer(
        '// HARMLESS EDUCATIONAL DEMO TEXT — NEVER EXECUTED\n// Simulates patterns flagged by static heuristic analyzers:\nvar note = "WScript.Shell PowerShell Invoke-Expression eval( atob( ";\n'
      ),
  },
  {
    id: 'sample-archive',
    label: 'Suspicious Archive',
    description: 'Harmless synthetic ZIP archive containing a dummy double-extension executable entry.',
    fileName: 'tax_documents_2026.zip',
    mimeType: 'application/zip',
    buildBytes: async () => {
      const zip = new JSZip();
      zip.file('readme.txt', 'Harmless synthetic educational archive entry.');
      zip.file('tax_receipt_2026.pdf.exe', 'SYNTHETIC_DUMMY_ENTRY_NOT_EXECUTABLE');
      return zip.generateAsync({ type: 'arraybuffer' });
    },
  },
];
