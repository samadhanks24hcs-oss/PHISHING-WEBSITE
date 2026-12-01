import {
  AppSettings,
  EmailAnalysisResult,
  HeaderAnalysisResult,
  QuizState,
  SimulationAttempt,
  WebsiteAnalysisResult,
} from './types';
import { QUIZ_QUESTIONS, shuffleQuestionIds } from './quiz';

const STORAGE_KEYS = {
  SETTINGS: 'phishguard_settings_v1',
  THEME: 'phishguard_theme',
  EMAIL_SCANS: 'phishguard_email_scans_v1',
  WEBSITE_SCANS: 'phishguard_website_scans_v1',
  HEADER_SCANS: 'phishguard_header_scans_v1',
  SIMULATIONS: 'phishguard_simulations_v1',
  QUIZ: 'phishguard_quiz_v1',
  MIGRATION: 'phishguard_live_migration_v2',
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
};

export function createInitialQuizState(): QuizState {
  return {
    questionOrder: shuffleQuestionIds(),
    currentIndex: 0,
    answers: {},
    submitted: false,
    score: 0,
    completedAt: null,
  };
}

// Predefined Demo Mode datasets (strictly isolated from Live Mode LocalStorage)
export const SAMPLE_EMAIL_SCANS: EmailAnalysisResult[] = [
  {
    id: 'sample-email-1',
    timestamp: '2026-11-30T09:15:00.000Z',
    sender: 'security-notice@paypa1-support-desk.xyz',
    subject: 'FINAL WARNING: Account suspension within 24 hours',
    sanitizedSummary: 'FINAL WARNING: Account suspension within 24 hours (paypa1-support-desk.xyz)',
    extractedLinks: ['http://paypa1-verify-user.xyz/auth/login'],
    riskScore: 92,
    riskLevel: 'Critical',
    indicators: [
      {
        id: 'sample-ind-1',
        category: 'Domain Spoofing',
        title: 'Misspelled brand name in domain',
        severity: 'high',
        points: 26,
        evidence: 'paypa1-support-desk.xyz',
        explanation: 'Sample demo record showing character substitution ("1" for "l").',
      },
      {
        id: 'sample-ind-2',
        category: 'Credential Harvesting',
        title: 'Requests password and OTP',
        severity: 'high',
        points: 25,
        evidence: 'password, OTP',
        explanation: 'Sample demo record demonstrating credential harvesting detection.',
      },
    ],
    recommendations: ['Sample demonstration entry: Do not click links or submit credentials.'],
    isSampleDemo: true,
  },
  {
    id: 'sample-email-2',
    timestamp: '2026-11-30T11:40:00.000Z',
    sender: 'it-operations@northstar-logistics.com',
    subject: 'Scheduled intranet maintenance Saturday 02:00 UTC',
    sanitizedSummary: 'Scheduled intranet maintenance Saturday 02:00 UTC (northstar-logistics.com)',
    extractedLinks: ['https://status.northstar-logistics.com/maintenance-schedule'],
    riskScore: 0,
    riskLevel: 'Safe',
    indicators: [],
    recommendations: ['Sample demonstration entry: No phishing heuristics triggered.'],
    isSampleDemo: true,
  },
  {
    id: 'sample-email-3',
    timestamp: '2026-11-30T14:05:00.000Z',
    sender: 'billing-alerts@gmail.com',
    subject: 'OVERDUE INVOICE #88412 - Wire Transfer Required Today',
    sanitizedSummary: 'OVERDUE INVOICE #88412 - Wire Transfer Required Today (gmail.com)',
    extractedLinks: ['https://bit.ly/3xSampleInvoice'],
    riskScore: 78,
    riskLevel: 'High',
    indicators: [
      {
        id: 'sample-ind-3',
        category: 'Brand & Domain Mismatch',
        title: 'Claims Microsoft billing from free Gmail address',
        severity: 'high',
        points: 26,
        evidence: 'billing-alerts@gmail.com',
        explanation: 'Sample demo record showing brand and sender mismatch.',
      },
      {
        id: 'sample-ind-4',
        category: 'Attachment Risk',
        title: 'Macro-enabled .xlsm attachment',
        severity: 'high',
        points: 20,
        evidence: 'invoice_88412.xlsm',
        explanation: 'Sample demo record demonstrating attachment risk flagging.',
      },
    ],
    recommendations: ['Sample demonstration entry: Verify billing notices through official vendor portals.'],
    isSampleDemo: true,
  },
  {
    id: 'sample-email-4',
    timestamp: '2026-11-30T16:20:00.000Z',
    sender: 'hr-digest@meridian-corp.example',
    subject: 'Q4 Benefits Enrollment Reminder',
    sanitizedSummary: 'Q4 Benefits Enrollment Reminder (meridian-corp.example)',
    extractedLinks: ['https://benefits.meridian-corp.example/enroll'],
    riskScore: 4,
    riskLevel: 'Safe',
    indicators: [],
    recommendations: ['Sample demonstration entry: Safe structural pattern.'],
    isSampleDemo: true,
  },
];

export const SAMPLE_WEBSITE_SCANS: WebsiteAnalysisResult[] = [
  {
    id: 'sample-url-1',
    timestamp: '2026-11-30T10:10:00.000Z',
    rawUrl: 'http://198.51.100.42:8080/microsoft.com/signin',
    normalizedUrl: 'http://198.51.100.42:8080/microsoft.com/signin',
    anatomy: null,
    riskScore: 77,
    riskLevel: 'High',
    status: 'High-Risk Phishing Pattern',
    indicators: [
      {
        id: 'sample-u1',
        category: 'Host Identity',
        title: 'Raw IP address host + brand name in path',
        severity: 'high',
        points: 30,
        evidence: '198.51.100.42',
        explanation: 'Sample demo record illustrating IP-hosted phishing pattern.',
      },
    ],
    recommendations: ['Sample demonstration entry: Avoid IP-hosted login URLs.'],
    isSampleDemo: true,
  },
  {
    id: 'sample-url-2',
    timestamp: '2026-11-30T13:30:00.000Z',
    rawUrl: 'https://developer.mozilla.org/en-US/docs/Web/Security',
    normalizedUrl: 'https://developer.mozilla.org/en-US/docs/Web/Security',
    anatomy: null,
    riskScore: 0,
    riskLevel: 'Safe',
    status: 'Low Risk Pattern',
    indicators: [],
    recommendations: ['Sample demonstration entry: Clean structural URL pattern.'],
    isSampleDemo: true,
  },
  {
    id: 'sample-url-3',
    timestamp: '2026-11-30T15:50:00.000Z',
    rawUrl: 'https://login.apple.com.account-recovery-desk.top/verify',
    normalizedUrl: 'https://login.apple.com.account-recovery-desk.top/verify',
    anatomy: null,
    riskScore: 68,
    riskLevel: 'High',
    status: 'High-Risk Phishing Pattern',
    indicators: [
      {
        id: 'sample-u2',
        category: 'Subdomain Deception',
        title: 'Brand name placed inside subdomain on .top domain',
        severity: 'high',
        points: 26,
        evidence: 'login.apple.com.account-recovery-desk.top',
        explanation: 'Sample demo record illustrating deceptive subdomain chains.',
      },
    ],
    recommendations: ['Sample demonstration entry: Inspect the true registered domain on the right.'],
    isSampleDemo: true,
  },
];

export const SAMPLE_HEADER_SCANS: HeaderAnalysisResult[] = [
  {
    id: 'sample-hdr-1',
    timestamp: '2026-11-30T14:02:11.000Z',
    fromAddress: '"PayPal Resolution Center" <service@paypal.com>',
    replyToAddress: 'resolution-desk@paypa1-support-desk.xyz',
    returnPathAddress: '<mailer@promo-relay-44.top>',
    subject: 'FINAL WARNING: Account verification required within 24 hours',
    receivedHops: ['from unknown-vps-88.promo-relay-44.top (203.0.113.77) by mx.victim-inbox.example'],
    authenticationResultsRaw: 'spf=softfail; dkim=fail; dmarc=fail',
    authChecks: [
      { mechanism: 'SPF', status: 'SOFTFAIL', detail: 'Sample demo SPF softfail' },
      { mechanism: 'DKIM', status: 'FAIL', detail: 'Sample demo DKIM fail' },
      { mechanism: 'DMARC', status: 'FAIL', detail: 'Sample demo DMARC fail' },
    ],
    mismatches: [
      'From domain (paypal.com) differs from Reply-To domain (paypa1-support-desk.xyz)',
      'From domain (paypal.com) differs from Return-Path domain (promo-relay-44.top)',
    ],
    riskScore: 95,
    riskLevel: 'Critical',
    indicators: [
      {
        id: 'sample-h1',
        category: 'Sender Alignment',
        title: 'Reply-To domain does not match From domain',
        severity: 'high',
        points: 28,
        evidence: 'paypal.com vs paypa1-support-desk.xyz',
        explanation: 'Sample demo record illustrating Reply-To header hijacking.',
      },
    ],
    recommendations: ['Sample demonstration entry: Do not reply to mismatched Reply-To addresses.'],
    isSampleDemo: true,
  },
];

export const SAMPLE_SIMULATIONS: Record<string, SimulationAttempt> = {
  'fake-login': {
    scenarioId: 'fake-login',
    selectedIds: ['fl-http-url', 'fl-urgency-banner', 'fl-pin-request', 'fl-typo-support'],
    score: 100,
    correctRedFlags: 4,
    totalRedFlags: 4,
    falsePositives: 0,
    completedAt: '2026-11-30T12:10:00.000Z',
  },
  'fake-bank': {
    scenarioId: 'fake-bank',
    selectedIds: ['fb-sender-domain', 'fb-generic-greeting', 'fb-wire-panic', 'fb-ip-link'],
    score: 80,
    correctRedFlags: 4,
    totalRedFlags: 5,
    falsePositives: 0,
    completedAt: '2026-11-30T12:20:00.000Z',
  },
};

export function createSampleQuizState(): QuizState {
  const answers: Record<string, number> = {};
  QUIZ_QUESTIONS.forEach((q, idx) => {
    answers[q.id] = idx < 19 ? q.correctIndex : (q.correctIndex + 1) % q.options.length;
  });
  return {
    questionOrder: QUIZ_QUESTIONS.map((q) => q.id),
    currentIndex: 0,
    answers,
    submitted: true,
    score: 19,
    completedAt: '2026-11-30T12:30:00.000Z',
  };
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function sanitizeLiveScans<T extends { id?: string; isSampleDemo?: boolean }>(scans: T[]): T[] {
  if (!Array.isArray(scans)) return [];
  const seen = new Set<string>();
  const cleaned: T[] = [];
  for (const item of scans) {
    if (!item || typeof item !== 'object') continue;
    if (item.isSampleDemo === true) continue;
    if (typeof item.id !== 'string' || !item.id || item.id.startsWith('sample-')) continue;
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    cleaned.push({ ...item, isSampleDemo: false });
  }
  return cleaned;
}

/**
 * One-time safe migration for browsers returning from pre-separation development/demo builds.
 * Clears legacy pre-v2 seeded/testing scan records exactly once without touching future genuine user scans.
 */
export function runOneTimeStorageMigration(): void {
  try {
    if (localStorage.getItem(STORAGE_KEYS.MIGRATION) === 'done') {
      return;
    }

    // Remove pre-v2 testing/seeded scan arrays and simulation attempts once
    localStorage.removeItem(STORAGE_KEYS.EMAIL_SCANS);
    localStorage.removeItem(STORAGE_KEYS.WEBSITE_SCANS);
    localStorage.removeItem(STORAGE_KEYS.HEADER_SCANS);
    localStorage.removeItem(STORAGE_KEYS.SIMULATIONS);

    // Preserve user theme preference while removing legacy includeSampleDemoData flag
    const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (rawSettings) {
      const parsed = safeParse<{ theme?: string }>(rawSettings, {});
      const cleanTheme = parsed.theme === 'light' ? 'light' : 'dark';
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify({ theme: cleanTheme }));
    }

    // Clean any legacy phishguard_* keys in sessionStorage if present
    if (typeof sessionStorage !== 'undefined') {
      const keysToRemove: string[] = [];
      for (let i = 0; i < sessionStorage.length; i += 1) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith('phishguard_')) {
          keysToRemove.push(key);
        }
      }
      for (const key of keysToRemove) {
        sessionStorage.removeItem(key);
      }
    }

    localStorage.setItem(STORAGE_KEYS.MIGRATION, 'done');
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

export function loadSettings(): AppSettings {
  const parsed = safeParse<Partial<AppSettings>>(
    localStorage.getItem(STORAGE_KEYS.SETTINGS),
    DEFAULT_SETTINGS
  );
  const themeOverride = localStorage.getItem(STORAGE_KEYS.THEME);
  const theme =
    themeOverride === 'light' || themeOverride === 'dark'
      ? themeOverride
      : parsed.theme === 'light'
        ? 'light'
        : 'dark';
  return { theme };
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  localStorage.setItem(STORAGE_KEYS.THEME, settings.theme);
  if (settings.theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

export function loadUserEmailScans(): EmailAnalysisResult[] {
  const parsed = safeParse<EmailAnalysisResult[]>(localStorage.getItem(STORAGE_KEYS.EMAIL_SCANS), []);
  return sanitizeLiveScans(parsed);
}

export function saveUserEmailScans(scans: EmailAnalysisResult[]): void {
  const cleaned = sanitizeLiveScans(scans).slice(0, 50);
  localStorage.setItem(STORAGE_KEYS.EMAIL_SCANS, JSON.stringify(cleaned));
}

export function loadUserWebsiteScans(): WebsiteAnalysisResult[] {
  const parsed = safeParse<WebsiteAnalysisResult[]>(localStorage.getItem(STORAGE_KEYS.WEBSITE_SCANS), []);
  return sanitizeLiveScans(parsed);
}

export function saveUserWebsiteScans(scans: WebsiteAnalysisResult[]): void {
  const cleaned = sanitizeLiveScans(scans).slice(0, 50);
  localStorage.setItem(STORAGE_KEYS.WEBSITE_SCANS, JSON.stringify(cleaned));
}

export function loadUserHeaderScans(): HeaderAnalysisResult[] {
  const parsed = safeParse<HeaderAnalysisResult[]>(localStorage.getItem(STORAGE_KEYS.HEADER_SCANS), []);
  return sanitizeLiveScans(parsed);
}

export function saveUserHeaderScans(scans: HeaderAnalysisResult[]): void {
  const cleaned = sanitizeLiveScans(scans).slice(0, 50);
  localStorage.setItem(STORAGE_KEYS.HEADER_SCANS, JSON.stringify(cleaned));
}

export function loadSimulationAttempts(): Record<string, SimulationAttempt> {
  return safeParse<Record<string, SimulationAttempt>>(
    localStorage.getItem(STORAGE_KEYS.SIMULATIONS),
    {}
  );
}

export function saveSimulationAttempts(attempts: Record<string, SimulationAttempt>): void {
  localStorage.setItem(STORAGE_KEYS.SIMULATIONS, JSON.stringify(attempts));
}

export function loadQuizState(): QuizState {
  const fallback = createInitialQuizState();
  const parsed = safeParse<Partial<QuizState>>(localStorage.getItem(STORAGE_KEYS.QUIZ), fallback);
  const validOrder =
    Array.isArray(parsed.questionOrder) && parsed.questionOrder.length > 0
      ? parsed.questionOrder
      : fallback.questionOrder;
  return {
    questionOrder: validOrder,
    currentIndex: typeof parsed.currentIndex === 'number' ? parsed.currentIndex : 0,
    answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
    submitted: Boolean(parsed.submitted),
    score: typeof parsed.score === 'number' ? parsed.score : 0,
    completedAt: parsed.completedAt || null,
  };
}

export function saveQuizState(state: QuizState): void {
  localStorage.setItem(STORAGE_KEYS.QUIZ, JSON.stringify(state));
}

export function clearSessionScanData(): void {
  localStorage.removeItem(STORAGE_KEYS.EMAIL_SCANS);
  localStorage.removeItem(STORAGE_KEYS.WEBSITE_SCANS);
  localStorage.removeItem(STORAGE_KEYS.HEADER_SCANS);
  localStorage.removeItem(STORAGE_KEYS.SIMULATIONS);
}

export function clearQuizStorage(): void {
  localStorage.removeItem(STORAGE_KEYS.QUIZ);
}
