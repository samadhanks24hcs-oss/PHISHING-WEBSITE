import { SimulationAttempt, SimulationScenario } from './types';

export const SIMULATION_SCENARIOS: SimulationScenario[] = [
  {
    id: 'fake-login',
    code: 'Scenario A',
    title: 'Fake Login Page Awareness',
    subtitle: 'CloudVault Workspace — Fictional SSO Sign-In Inspection',
    category: 'Credential Harvesting',
    difficulty: 'Foundational',
    description:
      'Inspect a sandboxed fictional cloud workspace login prompt. Identify which elements signal a credential-harvesting page versus normal interface elements.',
    fictionalContext:
      'You clicked a link from an unexpected "IT Session Expiry" message. This simulation stays strictly inside PhishGuard—the login button is inert and no credentials are ever accepted or transmitted.',
    indicators: [
      {
        id: 'fl-http-url',
        label: 'Address bar shows "http://cloudvault-drive-auth.xyz/sso/login" (unencrypted HTTP + .xyz domain)',
        artifactQuote: 'http://cloudvault-drive-auth.xyz/sso/login',
        isRedFlag: true,
        explanation:
          'CloudVault Workspace uses its primary corporate domain over HTTPS. A third-party .xyz domain over plain HTTP is a clear sign of a cloned login page.',
      },
      {
        id: 'fl-urgency-banner',
        label: 'Red countdown banner: "Session expires in 03:45 — Re-authenticate now or lose unsaved files"',
        artifactQuote: 'Session expires in 03:45 — Re-authenticate now or lose unsaved files',
        isRedFlag: true,
        explanation:
          'Artificial countdown timers pressure users into typing passwords quickly before checking the browser address bar.',
      },
      {
        id: 'fl-pin-request',
        label: 'Form asks for "Corporate Password + 4-Digit Recovery PIN + Backup Code"',
        artifactQuote: 'Enter Corporate Password, 4-Digit Recovery PIN & Backup Code',
        isRedFlag: true,
        explanation:
          'Asking for multiple recovery secrets simultaneously on a standard login screen is a classic credential-stuffing and MFA bypass harvest tactic.',
      },
      {
        id: 'fl-copyright-year',
        label: 'Footer displays "CloudVault Workspace · Privacy Policy · Terms"',
        artifactQuote: 'CloudVault Workspace · Privacy Policy · Terms',
        isRedFlag: false,
        explanation:
          'This is a normal footer element—attackers routinely copy real footer links and branding to look convincing, so footer branding alone is not a phishing indicator.',
      },
      {
        id: 'fl-typo-support',
        label: 'Help link points to "support@cloudvau1t-helpdesk.top" with "1" replacing "l"',
        artifactQuote: 'support@cloudvau1t-helpdesk.top',
        isRedFlag: true,
        explanation:
          'Substituting "1" for "l" (typosquatting) paired with a .top domain confirms the page is controlled by an impersonator.',
      },
      {
        id: 'fl-email-input',
        label: 'Sign-in box includes a standard "Work Email" text field',
        artifactQuote: 'Work Email input field',
        isRedFlag: false,
        explanation:
          'Having an email input field is standard for any sign-in form and is not suspicious by itself.',
      },
    ],
  },
  {
    id: 'fake-bank',
    code: 'Scenario B',
    title: 'Fake Bank Alert',
    subtitle: 'Meridian National Bank — Fictional Wire Transfer Alert Email',
    category: 'Financial Urgency & Spoofing',
    difficulty: 'Intermediate',
    description:
      'Review an urgent fictional banking alert claiming an unauthorized international wire transfer is pending. Spot the spoofing and social engineering clues.',
    fictionalContext:
      'Fictional organization notice: Meridian National Bank is an invented training entity. Analyze the headers, body copy, and link destination below.',
    indicators: [
      {
        id: 'fb-sender-domain',
        label: 'Sender address is "alerts@meridian-bank-security-notice.xyz"',
        artifactQuote: 'alerts@meridian-bank-security-notice.xyz',
        isRedFlag: true,
        explanation:
          'Banks send security notifications from their official registered domain (e.g., meridianbank.example), not a hyphenated .xyz lookalike domain.',
      },
      {
        id: 'fb-generic-greeting',
        label: 'Greeting opens with "Dear Valued Customer" instead of your name',
        artifactQuote: 'Dear Valued Customer,',
        isRedFlag: true,
        explanation:
          'While not proof alone, bulk phishing campaigns frequently use generic greetings because attackers lack customer account profiles.',
      },
      {
        id: 'fb-wire-panic',
        label: 'Claims "$1,840.00 wire transfer will finalize in 15 minutes unless cancelled via link"',
        artifactQuote: '$1,840.00 pending wire transfer — 15 minutes remaining to cancel',
        isRedFlag: true,
        explanation:
          'Combining a large financial loss with a 15-minute deadline induces panic so victims click the embedded link instead of calling the bank directly.',
      },
      {
        id: 'fb-ip-link',
        label: 'Button destination previews as "http://198.51.100.18/meridian/cancel-wire"',
        artifactQuote: 'http://198.51.100.18/meridian/cancel-wire',
        isRedFlag: true,
        explanation:
          'A legitimate financial institution never hosts customer cancellation portals on a raw unencrypted IP address.',
      },
      {
        id: 'fb-date-format',
        label: 'Email includes a standard timestamp in UTC format',
        artifactQuote: 'Timestamp: 14:22 UTC',
        isRedFlag: false,
        explanation:
          'Displaying a UTC timestamp in an automated notification is normal behavior and does not indicate phishing.',
      },
      {
        id: 'fb-otp-demand',
        label: 'Instructs user to "Confirm full debit card PIN and SMS OTP code on the next page"',
        artifactQuote: 'Enter your debit card PIN and 6-digit SMS OTP code to block the transfer',
        isRedFlag: true,
        explanation:
          'No legitimate bank asks for your card PIN or one-time SMS passcode to cancel a fraudulent transfer—the attacker uses that OTP to authorize the real theft.',
      },
    ],
  },
  {
    id: 'prize-scam',
    code: 'Scenario C',
    title: 'Prize and Reward Scam',
    subtitle: 'ApexTech Rewards — Fictional Loyalty Giveaway Notification',
    category: 'Advance-Fee & Reward Bait',
    difficulty: 'Foundational',
    description:
      'Examine a fictional "congratulations" reward notification promising a high-value tech bundle. Identify the warning signs before claiming.',
    fictionalContext:
      'Fictional organization notice: ApexTech Rewards is a simulated scenario brand created for awareness training.',
    indicators: [
      {
        id: 'ps-unsolicited-win',
        label: 'Claims you won a "$1,500 Executive Tech Bundle" in a contest you never entered',
        artifactQuote: 'Congratulations! You are today’s randomly selected $1,500 Tech Bundle winner!',
        isRedFlag: true,
        explanation:
          'Unsolicited high-value prize notifications for contests you never joined are a classic psychological lure.',
      },
      {
        id: 'ps-sender-top',
        label: 'Sender uses "winner-desk@apextech-promo-claim.top"',
        artifactQuote: 'winner-desk@apextech-promo-claim.top',
        isRedFlag: true,
        explanation:
          'A hyphenated promotional domain on a .top TLD does not match an established company’s primary communications domain.',
      },
      {
        id: 'ps-shortener',
        label: 'Claim link uses a URL shortener ("https://rb.gy/win-apex-claim")',
        artifactQuote: 'https://rb.gy/win-apex-claim',
        isRedFlag: true,
        explanation:
          'URL shorteners hide the actual destination site so users cannot inspect the domain before clicking.',
      },
      {
        id: 'ps-shipping-fee',
        label: 'Requires a "$4.95 verification card charge + Date of Birth" to release the prize',
        artifactQuote: 'Pay $4.95 verification fee via credit card and confirm Date of Birth',
        isRedFlag: true,
        explanation:
          'Small "shipping" or "verification" fees exist solely to steal credit card numbers, CVV codes, and personal identity details.',
      },
      {
        id: 'ps-unsubscribe',
        label: 'Includes an "Email Preferences" line at the bottom of the message',
        artifactQuote: 'Manage email preferences',
        isRedFlag: false,
        explanation:
          'Scammers frequently include fake preference or unsubscribe links to mimic legitimate marketing newsletters.',
      },
    ],
  },
];

export function evaluateSimulation(
  scenario: SimulationScenario,
  selectedIds: string[]
): SimulationAttempt {
  const selectedSet = new Set(selectedIds);
  const redFlags = scenario.indicators.filter((i) => i.isRedFlag);
  const safeItems = scenario.indicators.filter((i) => !i.isRedFlag);

  const correctRedFlags = redFlags.filter((i) => selectedSet.has(i.id)).length;
  const falsePositives = safeItems.filter((i) => selectedSet.has(i.id)).length;

  const rawPoints =
    (correctRedFlags / Math.max(1, redFlags.length)) * 100 - falsePositives * 15;
  const score = Math.max(0, Math.min(100, Math.round(rawPoints)));

  return {
    scenarioId: scenario.id,
    selectedIds,
    score,
    correctRedFlags,
    totalRedFlags: redFlags.length,
    falsePositives,
    completedAt: new Date().toISOString(),
  };
}
