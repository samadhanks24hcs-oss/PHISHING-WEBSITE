import { jsPDF } from 'jspdf';
import {
  DetectionIndicator,
  EmailAnalysisResult,
  HeaderAnalysisResult,
  QuizState,
  SimulationAttempt,
  WebsiteAnalysisResult,
} from './types';

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadBlob(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportSecurityReportCsv(params: {
  emailScans: EmailAnalysisResult[];
  websiteScans: WebsiteAnalysisResult[];
  headerScans: HeaderAnalysisResult[];
  simulations: Record<string, SimulationAttempt>;
  quiz: QuizState;
  totalQuizQuestions: number;
  isDemoMode: boolean;
}): void {
  const {
    emailScans,
    websiteScans,
    headerScans,
    simulations,
    quiz,
    totalQuizQuestions,
    isDemoMode,
  } = params;

  const totalScans = emailScans.length + websiteScans.length + headerScans.length;
  const safeScans =
    emailScans.filter((e) => e.riskLevel === 'Safe').length +
    websiteScans.filter((w) => w.riskLevel === 'Safe').length +
    headerScans.filter((h) => h.riskLevel === 'Safe').length;
  const suspiciousScans =
    emailScans.filter((e) => e.riskLevel === 'Low' || e.riskLevel === 'Medium').length +
    websiteScans.filter((w) => w.riskLevel === 'Low' || w.riskLevel === 'Medium').length +
    headerScans.filter((h) => h.riskLevel === 'Low' || h.riskLevel === 'Medium').length;
  const highRiskScans =
    emailScans.filter((e) => e.riskLevel === 'High' || e.riskLevel === 'Critical').length +
    websiteScans.filter((w) => w.riskLevel === 'High' || w.riskLevel === 'Critical').length +
    headerScans.filter((h) => h.riskLevel === 'High' || h.riskLevel === 'Critical').length;

  const simList = Object.values(simulations);
  const avgSimScore =
    simList.length > 0
      ? Math.round(simList.reduce((acc, s) => acc + s.score, 0) / simList.length)
      : 0;

  const lines: string[] = [];
  lines.push('PhishGuard Security & Awareness Report');
  lines.push(`Generated At,${escapeCsvCell(new Date().toISOString())}`);
  lines.push(`Mode,${escapeCsvCell(isDemoMode ? 'DEMO MODE - SAMPLE DATA' : 'Live Mode (Browser Session)')}`);
  lines.push('');

  lines.push('Summary Metric,Value');
  lines.push(`Total Scans (All Modules),${totalScans}`);
  lines.push(`Safe Scans,${safeScans}`);
  lines.push(`Suspicious Scans (Low/Medium),${suspiciousScans}`);
  lines.push(`High-Risk Scans (High/Critical),${highRiskScans}`);
  lines.push(`Email Scans,${emailScans.length}`);
  lines.push(`Website Scans,${websiteScans.length}`);
  lines.push(`Email Header Scans,${headerScans.length}`);
  lines.push(`Simulations Completed,${simList.length} / 3`);
  lines.push(`Average Simulation Awareness Score,${avgSimScore}%`);
  lines.push(
    `Awareness Quiz Score,${quiz.submitted ? `${quiz.score} / ${totalQuizQuestions}` : 'In Progress / Not Submitted'}`
  );
  lines.push('');

  lines.push('Unified Scan History (Sanitized)');
  lines.push('Timestamp,Scan Type,Source,Analyzed Input Summary,Risk Score,Risk Classification,Indicators');
  for (const scan of emailScans) {
    lines.push(
      [
        scan.timestamp,
        'Email Scan',
        scan.isSampleDemo ? 'Sample Demo' : 'User Session',
        scan.sanitizedSummary || `${scan.subject} (${scan.sender})`,
        scan.riskScore,
        scan.riskLevel,
        scan.indicators.length,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  for (const scan of websiteScans) {
    lines.push(
      [
        scan.timestamp,
        'Website Scan',
        scan.isSampleDemo ? 'Sample Demo' : 'User Session',
        scan.rawUrl,
        scan.riskScore,
        scan.riskLevel,
        scan.indicators.length,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  for (const scan of headerScans) {
    lines.push(
      [
        scan.timestamp,
        'Email Header Scan',
        scan.isSampleDemo ? 'Sample Demo' : 'User Session',
        `From: ${scan.fromAddress}`,
        scan.riskScore,
        scan.riskLevel,
        scan.indicators.length,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  const dateStamp = new Date().toISOString().slice(0, 10);
  downloadBlob(
    lines.join('\r\n'),
    `phishguard-security-report-${dateStamp}.csv`,
    'text/csv;charset=utf-8;'
  );
}

function addPdfHeader(doc: jsPDF, title: string, subtitle: string): number {
  doc.setFillColor(8, 13, 26);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(6, 182, 212);
  doc.setFontSize(10);
  doc.text('PHISHGUARD — PHISHING DETECTION & AWARENESS PLATFORM', 14, 12);
  doc.setTextColor(248, 250, 252);
  doc.setFontSize(16);
  doc.text(title, 14, 21);
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(9);
  doc.text(subtitle, 14, 28);
  return 42;
}

function writeWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight = 5
): number {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  let cursorY = y;
  for (const line of lines) {
    if (cursorY > 278) {
      doc.addPage();
      cursorY = 18;
    }
    doc.text(line, x, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
}

export function exportSingleScanPdf(params: {
  scanType: 'Email Phishing Analysis' | 'Website & URL Analysis' | 'Email Header Analysis';
  timestamp: string;
  targetSummary: string;
  riskScore: number;
  riskClassification: string;
  indicators: DetectionIndicator[];
  recommendations: string[];
  extraNotes?: string[];
}): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = addPdfHeader(
    doc,
    `${params.scanType} Report`,
    `Generated: ${new Date(params.timestamp).toLocaleString()} · Browser-Local Heuristic Assessment`
  );

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(`Scan Type: ${params.scanType}`, 14, y);
  y += 6;
  doc.text(`Risk Score: ${params.riskScore} / 100   |   Classification: ${params.riskClassification}`, 14, y);
  y += 6;
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  y = writeWrappedText(doc, `Analyzed Target: ${params.targetSummary}`, 14, y, 182, 4.8);
  y += 3;

  if (params.extraNotes && params.extraNotes.length > 0) {
    for (const note of params.extraNotes) {
      y = writeWrappedText(doc, note, 14, y, 182, 4.5);
    }
    y += 3;
  }

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text(`Detected Indicators (${params.indicators.length})`, 14, y);
  y += 6;

  doc.setFontSize(9.5);
  if (params.indicators.length === 0) {
    doc.setTextColor(22, 163, 74);
    y = writeWrappedText(doc, 'No heuristic warning signs triggered for this input.', 14, y, 182, 5);
    y += 2;
  } else {
    for (const ind of params.indicators) {
      if (y > 265) {
        doc.addPage();
        y = 18;
      }
      doc.setTextColor(15, 23, 42);
      y = writeWrappedText(
        doc,
        `• [${ind.category} | +${ind.points} pts] ${ind.title}`,
        14,
        y,
        182,
        4.8
      );
      doc.setTextColor(71, 85, 105);
      y = writeWrappedText(doc, `  Evidence: ${ind.evidence}`, 14, y, 182, 4.5);
      y = writeWrappedText(doc, `  Explanation: ${ind.explanation}`, 14, y, 182, 4.5);
      y += 2;
    }
  }

  y += 3;
  if (y > 260) {
    doc.addPage();
    y = 18;
  }
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text('Recommended Security Actions', 14, y);
  y += 6;
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  for (const rec of params.recommendations) {
    y = writeWrappedText(doc, `• ${rec}`, 14, y, 182, 4.8);
  }

  y += 4;
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  writeWrappedText(
    doc,
    'Disclaimer: PhishGuard is an educational browser-local heuristic platform. It does not perform live DNS/threat-feed lookups or replace enterprise security software.',
    14,
    y,
    182,
    4
  );

  const stamp = new Date().toISOString().slice(0, 10);
  doc.save(`phishguard-scan-report-${stamp}.pdf`);
}

export function exportFullSecurityReportPdf(params: {
  emailScans: EmailAnalysisResult[];
  websiteScans: WebsiteAnalysisResult[];
  headerScans: HeaderAnalysisResult[];
  simulations: Record<string, SimulationAttempt>;
  quiz: QuizState;
  totalQuizQuestions: number;
  isDemoMode: boolean;
}): void {
  const {
    emailScans,
    websiteScans,
    headerScans,
    simulations,
    quiz,
    totalQuizQuestions,
    isDemoMode,
  } = params;

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = addPdfHeader(
    doc,
    'Security & Awareness Summary Report',
    `Generated: ${new Date().toLocaleString()} · Mode: ${isDemoMode ? 'DEMO MODE - SAMPLE DATA' : 'Live Browser Session'}`
  );

  const totalScans = emailScans.length + websiteScans.length + headerScans.length;
  const safeScans =
    emailScans.filter((e) => e.riskLevel === 'Safe').length +
    websiteScans.filter((w) => w.riskLevel === 'Safe').length +
    headerScans.filter((h) => h.riskLevel === 'Safe').length;
  const suspiciousScans =
    emailScans.filter((e) => e.riskLevel === 'Low' || e.riskLevel === 'Medium').length +
    websiteScans.filter((w) => w.riskLevel === 'Low' || w.riskLevel === 'Medium').length +
    headerScans.filter((h) => h.riskLevel === 'Low' || h.riskLevel === 'Medium').length;
  const highRiskScans =
    emailScans.filter((e) => e.riskLevel === 'High' || e.riskLevel === 'Critical').length +
    websiteScans.filter((w) => w.riskLevel === 'High' || w.riskLevel === 'Critical').length +
    headerScans.filter((h) => h.riskLevel === 'High' || h.riskLevel === 'Critical').length;

  const simList = Object.values(simulations);
  const avgSim =
    simList.length > 0
      ? Math.round(simList.reduce((acc, s) => acc + s.score, 0) / simList.length)
      : 0;

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text('Executive Metrics', 14, y);
  y += 6;
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);

  const summaryLines = [
    `Total Scans Recorded: ${totalScans} (Emails: ${emailScans.length}, Websites: ${websiteScans.length}, Headers: ${headerScans.length})`,
    `Classification Breakdown: Safe: ${safeScans} · Suspicious (Low/Medium): ${suspiciousScans} · High-Risk (High/Critical): ${highRiskScans}`,
    `Attack Simulations Completed: ${simList.length} / 3 (Average Score: ${simList.length > 0 ? `${avgSim}%` : 'Pending'})`,
    `Awareness Quiz: ${quiz.submitted ? `${quiz.score} / ${totalQuizQuestions} (${Math.round((quiz.score / totalQuizQuestions) * 100)}%)` : 'In Progress / Not Submitted'}`,
  ];
  for (const line of summaryLines) {
    y = writeWrappedText(doc, `• ${line}`, 14, y, 182, 5.2);
  }

  y += 4;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text('Recent Scan History (Sanitized)', 14, y);
  y += 6;
  doc.setFontSize(9);

  const unified = [
    ...emailScans.map((e) => ({
      time: e.timestamp,
      type: 'Email',
      source: e.isSampleDemo ? 'Sample Demo' : 'Session',
      target: e.sanitizedSummary || e.subject,
      score: e.riskScore,
      level: e.riskLevel,
    })),
    ...websiteScans.map((w) => ({
      time: w.timestamp,
      type: 'Website',
      source: w.isSampleDemo ? 'Sample Demo' : 'Session',
      target: w.rawUrl,
      score: w.riskScore,
      level: w.riskLevel,
    })),
    ...headerScans.map((h) => ({
      time: h.timestamp,
      type: 'Header',
      source: h.isSampleDemo ? 'Sample Demo' : 'Session',
      target: h.fromAddress,
      score: h.riskScore,
      level: h.riskLevel,
    })),
  ]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 15);

  if (unified.length === 0) {
    doc.setTextColor(100, 116, 139);
    y = writeWrappedText(doc, 'No scan history entries available.', 14, y, 182, 5);
  } else {
    for (const row of unified) {
      doc.setTextColor(15, 23, 42);
      y = writeWrappedText(
        doc,
        `[${row.type} · ${row.source}] Score: ${row.score}/100 (${row.level}) — ${row.target}`,
        14,
        y,
        182,
        4.8
      );
    }
  }

  y += 4;
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  writeWrappedText(
    doc,
    'Educational Disclaimer: All PhishGuard scans run locally in the browser using educational heuristic rules. Sample demo data is explicitly labeled.',
    14,
    y,
    182,
    4
  );

  const stamp = new Date().toISOString().slice(0, 10);
  doc.save(`phishguard-security-report-${stamp}.pdf`);
}
