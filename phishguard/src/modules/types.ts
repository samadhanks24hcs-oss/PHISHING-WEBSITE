export type NavSection =
  | 'dashboard'
  | 'email-scanner'
  | 'header-analyzer'
  | 'website-scanner'
  | 'attack-simulation'
  | 'awareness-quiz'
  | 'learning-center'
  | 'security-reports'
  | 'settings'
  | 'about';

export type RiskLevel = 'Safe' | 'Low' | 'Medium' | 'High' | 'Critical';

export type IndicatorSeverity = 'high' | 'medium' | 'low' | 'supporting';

export interface DetectionIndicator {
  id: string;
  category: string;
  title: string;
  severity: IndicatorSeverity;
  points: number;
  evidence: string;
  explanation: string;
}

export interface EmailAnalysisResult {
  id: string;
  timestamp: string;
  sender: string;
  subject: string;
  sanitizedSummary: string;
  extractedLinks: string[];
  riskScore: number;
  riskLevel: RiskLevel;
  indicators: DetectionIndicator[];
  recommendations: string[];
  isSampleDemo?: boolean;
}

export type HeaderAuthStatus = 'PASS' | 'FAIL' | 'SOFTFAIL' | 'NONE' | 'UNAVAILABLE';

export interface HeaderAuthCheck {
  mechanism: 'SPF' | 'DKIM' | 'DMARC';
  status: HeaderAuthStatus;
  detail: string;
}

export interface HeaderAnalysisResult {
  id: string;
  timestamp: string;
  fromAddress: string;
  replyToAddress: string;
  returnPathAddress: string;
  subject: string;
  receivedHops: string[];
  authenticationResultsRaw: string;
  authChecks: HeaderAuthCheck[];
  mismatches: string[];
  riskScore: number;
  riskLevel: RiskLevel;
  indicators: DetectionIndicator[];
  recommendations: string[];
  malformedWarning?: string;
  isSampleDemo?: boolean;
}

export type WebsiteStatus =
  | 'Low Risk Pattern'
  | 'Caution Advised'
  | 'Suspicious Structure'
  | 'High-Risk Phishing Pattern';

export interface LocalUrlAnatomy {
  protocol: string;
  hostname: string;
  subdomains: string;
  registeredDomain: string;
  tld: string;
  port: string;
  path: string;
  queryParams: Array<{ key: string; value: string }>;
  isIpAddress: boolean;
  hasPunycode: boolean;
  totalLength: number;
}

export interface WebsiteAnalysisResult {
  id: string;
  timestamp: string;
  rawUrl: string;
  normalizedUrl: string;
  anatomy: LocalUrlAnatomy | null;
  riskScore: number;
  riskLevel: RiskLevel;
  status: WebsiteStatus;
  indicators: DetectionIndicator[];
  recommendations: string[];
  parseError?: string;
  isSampleDemo?: boolean;
}

export interface SimulationIndicatorItem {
  id: string;
  label: string;
  artifactQuote: string;
  isRedFlag: boolean;
  explanation: string;
}

export interface SimulationScenario {
  id: 'fake-login' | 'fake-bank' | 'prize-scam';
  code: string;
  title: string;
  subtitle: string;
  category: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Advanced';
  description: string;
  fictionalContext: string;
  indicators: SimulationIndicatorItem[];
}

export interface SimulationAttempt {
  scenarioId: SimulationScenario['id'];
  selectedIds: string[];
  score: number;
  correctRedFlags: number;
  totalRedFlags: number;
  falsePositives: number;
  completedAt: string;
}

export interface QuizQuestion {
  id: string;
  topic:
    | 'Phishing Emails'
    | 'Fake Websites'
    | 'Suspicious URLs'
    | 'Social Engineering'
    | 'Password Security'
    | 'Email Spoofing'
    | 'HTTPS'
    | 'OTP Scams'
    | 'Attachment Security';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizState {
  questionOrder: string[];
  currentIndex: number;
  answers: Record<string, number>;
  submitted: boolean;
  score: number;
  completedAt: string | null;
}

export interface AppSettings {
  theme: 'dark' | 'light';
}

export type FileRiskLevel =
  | 'Safe-looking'
  | 'Low Risk'
  | 'Medium Risk'
  | 'High Risk'
  | 'Critical Risk';

export type FileInspectionCoverage =
  | 'Full Static Inspection'
  | 'Container / Metadata Inspection'
  | 'Header & Signature Inspection Only';

export interface FileArchiveEntry {
  name: string;
  compressedSize: number;
  uncompressedSize: number;
  encrypted: boolean;
  flagged: boolean;
  reason?: string;
}

export interface FileAnalysisResult {
  id: string;
  timestamp: string;
  fileName: string;
  sanitizedFileName: string;
  fileSizeBytes: number;
  formattedSize: string;
  declaredMimeType: string;
  declaredExtension: string;
  extensionChain: string[];
  detectedSignature: string;
  detectedCategory: string;
  inspectionCoverage: FileInspectionCoverage;
  inspectionLimitationNote?: string;
  sha256Hash: string;
  characteristics: string[];
  archiveEntries?: FileArchiveEntry[];
  riskScore: number;
  riskLevel: FileRiskLevel;
  indicators: DetectionIndicator[];
  recommendations: string[];
  isSimulatedSample?: boolean;
  sampleLabel?: string;
}

