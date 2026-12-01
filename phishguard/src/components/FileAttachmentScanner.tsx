import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Check,
  CheckCircle2,
  Copy,
  FileCode2,
  FileSearch,
  FileWarning,
  Info,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  analyzeAttachmentFile,
  ATTACHMENT_DISCLAIMER,
  FILE_TEST_SAMPLES,
  FileSampleDefinition,
  formatFileSize,
  MAX_ATTACHMENT_SIZE_BYTES,
  sanitizeDisplayFilename,
} from '../modules/fileScanner';
import { FileAnalysisResult, FileRiskLevel } from '../modules/types';
import { RiskGauge } from './RiskGauge';

interface FileAttachmentScannerProps {
  onResultChange?: (result: FileAnalysisResult | null) => void;
}

type PendingAttachment =
  | { kind: 'upload'; file: File }
  | { kind: 'sample'; sample: FileSampleDefinition };

export const FileAttachmentScanner: React.FC<FileAttachmentScannerProps> = ({
  onResultChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pending, setPending] = useState<PendingAttachment | null>(null);
  const [result, setResult] = useState<FileAnalysisResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressStage, setProgressStage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedHash, setCopiedHash] = useState(false);

  const validateAndSelectFile = (file: File | undefined | null) => {
    if (!file) return;
    setErrorMsg('');
    setCopiedHash(false);

    if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
      setPending(null);
      setResult(null);
      onResultChange?.(null);
      setErrorMsg(
        `File "${sanitizeDisplayFilename(file.name)}" is ${formatFileSize(file.size)}, which exceeds the 20 MB maximum size limit.`
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size === 0) {
      setPending(null);
      setResult(null);
      onResultChange?.(null);
      setErrorMsg(
        `File "${sanitizeDisplayFilename(file.name)}" is 0 bytes (empty) and cannot be analyzed.`
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setPending({ kind: 'upload', file });
    setResult(null);
    onResultChange?.(null);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    validateAndSelectFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndSelectFile(file);
  };

  const handleAnalyzePending = async (targetOverride?: PendingAttachment) => {
    const activeTarget = targetOverride || pending;
    if (!activeTarget) {
      setErrorMsg('Please choose a file or select a synthetic test sample first.');
      return;
    }

    setErrorMsg('');
    setCopiedHash(false);
    setIsAnalyzing(true);
    setProgressPercent(10);
    setProgressStage('Validating attachment size & initializing local inspection...');

    try {
      let analysis: FileAnalysisResult;

      if (activeTarget.kind === 'upload') {
        const { file } = activeTarget;
        if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
          throw new Error('Selected file exceeds the 20 MB browser analysis limit.');
        }
        const buffer = await file.arrayBuffer();
        analysis = await analyzeAttachmentFile({
          fileName: file.name,
          mimeType: file.type,
          buffer,
          isSimulatedSample: false,
          onProgress: (pct, stage) => {
            setProgressPercent(pct);
            setProgressStage(stage);
          },
        });
      } else {
        const { sample } = activeTarget;
        const buffer = await sample.buildBytes();
        analysis = await analyzeAttachmentFile({
          fileName: sample.fileName,
          mimeType: sample.mimeType,
          buffer,
          isSimulatedSample: true,
          sampleLabel: `Synthetic Sample: ${sample.label}`,
          onProgress: (pct, stage) => {
            setProgressPercent(pct);
            setProgressStage(stage);
          },
        });
      }

      setResult(analysis);
      onResultChange?.(analysis);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to read or inspect this file locally.';
      setErrorMsg(msg);
      setResult(null);
      onResultChange?.(null);
    } finally {
      setIsAnalyzing(false);
      // Clear raw file input value so temporary file handle references can be released
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSelectSample = async (sample: FileSampleDefinition) => {
    const nextTarget: PendingAttachment = { kind: 'sample', sample };
    setPending(nextTarget);
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    await handleAnalyzePending(nextTarget);
  };

  const handleRemoveFile = () => {
    setPending(null);
    setResult(null);
    setErrorMsg('');
    setProgressPercent(0);
    setProgressStage('');
    setCopiedHash(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onResultChange?.(null);
  };

  const handleCopyHash = async () => {
    if (!result?.sha256Hash) return;
    try {
      await navigator.clipboard.writeText(result.sha256Hash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    } catch {
      setErrorMsg('Clipboard copy unavailable in this browser context. Please select and copy the hash manually.');
    }
  };

  const mapTone = (level: FileRiskLevel) => {
    if (level === 'Critical Risk') return 'critical';
    if (level === 'High Risk') return 'high';
    if (level === 'Medium Risk') return 'medium';
    if (level === 'Low Risk') return 'low';
    return 'safe';
  };

  const getVisualBadgeClasses = (level: FileRiskLevel) => {
    switch (level) {
      case 'Critical Risk':
        return 'border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-300';
      case 'High Risk':
        return 'border-orange-500/50 bg-orange-500/10 text-orange-700 dark:text-orange-300';
      case 'Medium Risk':
      case 'Low Risk':
        return 'border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-300';
      default:
        return 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    }
  };

  const pendingName =
    pending?.kind === 'upload'
      ? sanitizeDisplayFilename(pending.file.name)
      : pending?.kind === 'sample'
        ? pending.sample.fileName
        : '';

  const pendingSize =
    pending?.kind === 'upload'
      ? formatFileSize(pending.file.size)
      : pending?.kind === 'sample'
        ? 'Synthetic Test Sample'
        : '';

  const pendingMime =
    pending?.kind === 'upload'
      ? pending.file.type || 'application/octet-stream (unspecified)'
      : pending?.kind === 'sample'
        ? pending.sample.mimeType
        : '';

  return (
    <section
      aria-labelledby="file-attachment-scanner-title"
      className="pt-2 space-y-6"
    >
      {/* Section Header + Synthetic Sample Selector */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                Local Browser Attachment Analysis · Max 20 MB
              </div>
              <h2
                id="file-attachment-scanner-title"
                className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
              >
                File &amp; Attachment Security Scanner
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Inspect suspicious email attachments locally for magic-byte mismatches, double extensions, macros, embedded PDF scripts, risky ZIP contents, and SHA-256 fingerprints—without uploading or executing files.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
              Synthetic Samples (Harmless):
            </span>
            {FILE_TEST_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSelectSample(sample)}
                title={sample.description}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-blue-500 dark:hover:border-cyan-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Upload Dropzone & Controls */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDragging(false);
            }}
            onDrop={handleDrop}
            className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
              isDragging
                ? 'border-cyan-500 bg-cyan-500/10'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#080D1A]'
            }`}
          >
            <Upload className="w-8 h-8 mx-auto text-blue-600 dark:text-cyan-400" />
            <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Drag and drop an email attachment here
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Supports PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, ZIP, TXT, JPG/PNG, JS, HTML, EXE &amp; more (up to 20 MB)
            </p>

            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileInputChange}
              className="sr-only"
              id="attachment-file-input"
              aria-label="Choose attachment file to scan"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-blue-500/60 bg-blue-600/10 text-blue-700 dark:text-cyan-300 hover:bg-blue-600/20 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Choose File
            </button>
          </div>

          {/* Uploaded / Selected File Info */}
          {pending && (
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080D1A] space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-cyan-700 dark:text-cyan-400">
                    {pending.kind === 'sample' ? 'Synthetic Test File Selected' : 'Selected Attachment'}
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 break-all">
                    {pendingName}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  aria-label="Remove selected file"
                  title="Remove file"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Size: </span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{pendingSize}</span>
                </div>
                <div className="truncate">
                  <span className="text-slate-500 dark:text-slate-400">MIME: </span>
                  <span className="font-mono text-slate-800 dark:text-slate-200" title={pendingMime}>
                    {pendingMime}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Error Feedback */}
          {errorMsg && (
            <div className="p-3 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">
              {errorMsg}
            </div>
          )}

          {/* Progress Indicator */}
          {isAnalyzing && (
            <div className="p-3.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-cyan-800 dark:text-cyan-300">
                <span>{progressStage || 'Analyzing file locally...'}</span>
                <span className="font-mono tabular-nums">{progressPercent}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-cyan-500 transition-all duration-200"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              disabled={!pending || isAnalyzing}
              onClick={() => handleAnalyzePending()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSearch className="w-4 h-4" />
              {isAnalyzing ? 'Analyzing...' : 'Analyze File'}
            </button>

            <button
              type="button"
              disabled={!pending && !result && !errorMsg}
              onClick={handleRemoveFile}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Clear File
            </button>
          </div>

          {/* Privacy & Non-Execution Notice */}
          <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2.5 leading-relaxed">
            <Lock className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
            <span>
              Files are inspected strictly in browser memory and are never uploaded, executed, extracted to disk, or saved to LocalStorage.
            </span>
          </div>
        </div>

        {/* Right: Results Panel */}
        <div className="lg:col-span-7 space-y-4">
          {!result ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-8 text-center">
              <FileSearch className="w-10 h-10 mx-auto text-blue-600 dark:text-cyan-400 opacity-80" />
              <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-50">
                Ready for Local Attachment Inspection
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Upload a file (max 20 MB) or pick one of the harmless synthetic test samples above to inspect magic bytes, extensions, macros, archives, and SHA-256 hashes.
              </p>
              <div className="mt-6 text-left border-t border-slate-200 dark:border-slate-800 pt-4 text-xs text-slate-500 dark:text-slate-400 space-y-1.5">
                <div className="font-semibold text-slate-700 dark:text-slate-300">
                  Static Browser Checks Performed:
                </div>
                <p>
                  Magic-byte signature verification · Extension &amp; MIME mismatch checks · Double-extension &amp; RLO filename deception · OOXML VBA macro &amp; ZIP payload inspection · Static PDF script/action scan · Web Crypto SHA-256 fingerprint
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-6">
              {/* Top Gauge + Classification */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                <div>
                  {result.isSimulatedSample && (
                    <div className="mb-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                      Simulated Educational Sample Result ({result.sampleLabel})
                    </div>
                  )}
                  <RiskGauge
                    score={result.riskScore}
                    label={result.riskLevel}
                    tone={mapTone(result.riskLevel)}
                  />
                </div>

                <div
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${getVisualBadgeClasses(
                    result.riskLevel
                  )}`}
                >
                  {result.riskLevel}
                </div>
              </div>

              {/* File Info & SHA-256 Fingerprint */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  File Information &amp; SHA-256 Fingerprint
                </h3>

                <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A] px-4">
                  <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-medium text-slate-500 dark:text-slate-400">File Name</dt>
                    <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100 break-all sm:text-right">
                      {result.sanitizedFileName}
                    </dd>
                  </div>
                  <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-medium text-slate-500 dark:text-slate-400">File Size</dt>
                    <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {result.formattedSize} ({result.fileSizeBytes.toLocaleString()} bytes)
                    </dd>
                  </div>
                  <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-medium text-slate-500 dark:text-slate-400">Declared Extension / MIME</dt>
                    <dd className="font-mono text-slate-900 dark:text-slate-100 break-all sm:text-right">
                      {result.declaredExtension} · {result.declaredMimeType}
                    </dd>
                  </div>
                  <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-medium text-slate-500 dark:text-slate-400">Detected Signature</dt>
                    <dd className="font-mono font-semibold text-blue-600 dark:text-cyan-400 break-all sm:text-right">
                      {result.detectedSignature}
                    </dd>
                  </div>
                  <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-medium text-slate-500 dark:text-slate-400">Detected File Type</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100 sm:text-right">
                      {result.detectedCategory} ({result.inspectionCoverage})
                    </dd>
                  </div>
                </dl>

                {/* SHA-256 Hash Box */}
                <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080D1A] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      SHA-256 Cryptographic Fingerprint
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyHash}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      {copiedHash ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Hash</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="font-mono text-xs text-cyan-700 dark:text-cyan-300 break-all select-all">
                    {result.sha256Hash}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    A SHA-256 hash uniquely identifies the exact contents of a file, but having a hash alone does not establish whether the file is safe or malicious.
                  </p>
                </div>
              </div>

              {/* Inspection Coverage Limitation Notice */}
              {result.inspectionLimitationNote && (
                <div className="p-3.5 rounded-lg border border-amber-300/70 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/20 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
                  <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Inspection Scope Notice:</strong> {result.inspectionLimitationNote}
                  </span>
                </div>
              )}

              {/* Detected Characteristics */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-2">
                  Detected File Characteristics
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {result.characteristics.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <FileCode2 className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                      <span className="font-mono break-all">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Archive Contents Table (if ZIP inspected in-memory) */}
              {result.archiveEntries && result.archiveEntries.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-2 flex items-center gap-2">
                    <Archive className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                    <span>Static ZIP Entry Listing ({result.archiveEntries.length})</span>
                  </h3>
                  <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400">
                          <th className="py-2 px-3">Entry Name</th>
                          <th className="py-2 px-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {result.archiveEntries.slice(0, 30).map((entry, idx) => (
                          <tr key={idx} className="bg-white dark:bg-[#080D1A]">
                            <td className="py-2 px-3 font-mono text-slate-800 dark:text-slate-200 break-all">
                              {entry.name}
                            </td>
                            <td className="py-2 px-3 whitespace-nowrap">
                              {entry.flagged ? (
                                <span className="font-semibold text-red-600 dark:text-red-400">
                                  {entry.reason || 'Flagged'}
                                </span>
                              ) : (
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  Standard entry
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Suspicious Indicators */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">
                  Suspicious Indicators ({result.indicators.length})
                </h3>

                {result.indicators.length === 0 ? (
                  <div className="p-4 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-950/20 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                      No heuristic warning signs were detected in the file header, extension, or supported static structure. Note that this does not certify the file is malware-free.
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {result.indicators.map((ind) => {
                      const isHigh = ind.severity === 'high';
                      const isMed = ind.severity === 'medium';
                      return (
                        <div
                          key={ind.id}
                          className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {isHigh ? (
                                <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                              ) : isMed ? (
                                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                              ) : (
                                <FileWarning className="w-4 h-4 text-yellow-600 dark:text-yellow-400 shrink-0" />
                              )}
                              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {ind.title}
                              </span>
                            </div>
                            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                              {ind.category} · +{ind.points} pts
                            </span>
                          </div>
                          <div className="mt-2 font-mono text-xs text-slate-700 dark:text-cyan-300 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded break-all">
                            Evidence: {ind.evidence}
                          </div>
                          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {ind.explanation}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Security Recommendations */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-2.5">
                  Security Recommendations
                </h3>
                <ul className="space-y-2">
                  {result.recommendations.map((rec, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Required Heuristic Disclaimer */}
              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong className="font-semibold text-slate-800 dark:text-slate-200">
                  Security Disclaimer:
                </strong>{' '}
                {ATTACHMENT_DISCLAIMER}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
