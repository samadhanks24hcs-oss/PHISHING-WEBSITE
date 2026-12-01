export interface PhishingTypeGuide {
  id: string;
  name: string;
  channel: string;
  summary: string;
  howItWorks: string;
  redFlags: string[];
  example: string;
  defense: string;
}

export const PHISHING_TYPES: PhishingTypeGuide[] = [
  {
    id: 'phishing-attacks',
    name: 'Mass Phishing Attacks',
    channel: 'Bulk Email Campaigns',
    summary:
      'High-volume deceptive messages disguised as password resets, delivery notices, or account warnings sent to thousands of recipients.',
    howItWorks:
      'Attackers cast a wide net hoping a fraction of recipients hold accounts at the impersonated bank, cloud service, or courier.',
    redFlags: [
      'Generic greetings ("Dear Customer") and impersonal urgency',
      'Lookalike sender domains or high-abuse TLDs (.xyz, .top)',
      'Links demanding immediate credential or payment verification',
    ],
    example: '"Your cloud storage is 99% full — sign in within 2 hours to avoid file deletion."',
    defense:
      'Never follow urgent account-warning links; check account status directly via your saved bookmark.',
  },
  {
    id: 'spear-phishing',
    name: 'Spear Phishing',
    channel: 'Targeted Email / Messaging',
    summary:
      'Highly customized phishing aimed at a specific individual, team, or organization using researched context.',
    howItWorks:
      'Threat actors gather job titles, project names, or vendor relationships from public profiles and craft tailored requests that blend into daily workflows.',
    redFlags: [
      'References real colleagues or recent company events paired with an urgent action',
      'Requests bypassing standard approval steps for "confidential" work',
      'External sender warning banner combined with internal-sounding context',
    ],
    example: '"Hi Maya, following up on the Q4 vendor onboarding sheet—please sign in to review the revised terms."',
    defense:
      'Verify unusual requests involving data exports, credentials, or approvals through a second known channel.',
  },
  {
    id: 'whaling',
    name: 'Whaling',
    channel: 'Executive & High-Privilege Targets',
    summary:
      'A specialized form of spear phishing targeting senior executives, board members, or high-privilege administrators.',
    howItWorks:
      'Lures mimic legal subpoenas, board resolutions, M&A documents, or urgent executive authorizations where high stakes discourage questioning.',
    redFlags: [
      'Urgent legal, compliance, or acquisition notices demanding immediate sign-in',
      'Executive impersonation requesting gift cards, payroll changes, or wire transfers',
      'Strict instructions to keep the transaction secret',
    ],
    example: '"CONFIDENTIAL: Subpoena notice #9021 — review attached PDF before 3 PM."',
    defense:
      'Enforce out-of-band dual authorization for all financial transfers and protect executive accounts with FIDO2 hardware keys.',
  },
  {
    id: 'smishing',
    name: 'Smishing (SMS Phishing)',
    channel: 'SMS / Mobile Messaging Apps',
    summary:
      'Deceptive text messages containing shortened links or fake delivery, toll, or banking alerts.',
    howItWorks:
      'Mobile screens truncate URLs and make domain inspection harder. Attackers send fake parcel tracking or bank lock alerts linking to mobile-styled credential forms.',
    redFlags: [
      'Random 10-digit numbers or foreign country codes sending bank/postal alerts',
      'Shortened links (bit.ly, rb.gy) claiming a package needs an address fee',
      'Urgent "account locked" prompts asking for card details',
    ],
    example: '"USPS Notice: Package held due to incomplete street number. Update now: https://rb.gy/sample"',
    defense:
      'Never tap links in unsolicited texts; open the official courier or banking app directly instead.',
  },
  {
    id: 'vishing',
    name: 'Vishing (Voice Phishing)',
    channel: 'Phone Calls & VoIP',
    summary:
      'Social engineering over phone calls where attackers impersonate bank fraud teams, IT helpdesks, or government agencies.',
    howItWorks:
      'Caller ID spoofing displays a familiar company number while the caller pressures the victim to read out OTP codes, install remote access tools, or move funds.',
    redFlags: [
      'Caller asks you to read back a 6-digit SMS or authenticator OTP code',
      'Pressures you to install remote desktop software to "fix" an urgent breach',
      'Threatens immediate arrest, account freeze, or termination if you hang up',
    ],
    example: '"This is Fraud Prevention—read me the 6-digit code we just texted you to stop a $2,000 transfer."',
    defense:
      'Hang up immediately and call the official number printed on the back of your card or listed on the official company directory.',
  },
  {
    id: 'email-spoofing',
    name: 'Email Spoofing',
    channel: 'Email Headers & Domains',
    summary:
      'Forging the sender "From" header or using lookalike domains so an email appears to originate from a trusted organization.',
    howItWorks:
      'Attackers either abuse misconfigured mail servers without strict DMARC policies or register lookalike domains (typosquatting) paired with familiar display names.',
    redFlags: [
      'Display name says "IT Support" while the address ends in an unrelated domain',
      'Subtle character swaps such as "rn" for "m" or "1" for "l"',
      'Reply-To address differs from the visible From address',
    ],
    example: 'From: "Payroll Desk" <payroll@company.com> · Reply-To: <alerts@payro11-update.xyz>',
    defense:
      'Inspect the full email address beyond the display name, and enforce SPF, DKIM, and DMARC p=reject.',
  },
  {
    id: 'clone-phishing',
    name: 'Clone Phishing',
    channel: 'Modified Legitimate Emails',
    summary:
      'Copying a real, previously delivered legitimate email and replacing its clean link or attachment with a malicious version.',
    howItWorks:
      'If an attacker gains access to a mailbox or mailing list, they resend an authentic receipt or meeting notice claiming it is an "updated version" with a weaponized attachment.',
    redFlags: [
      'Exact copy of an earlier email claiming "Resending updated attachment"',
      'Slightly altered sender domain or unexpected .zip / .xlsm attachment',
      'Links pointing to a different domain than the original email',
    ],
    example: '"Re-sending the corrected Q3 schedule—please enable macros in the updated .xlsm file."',
    defense:
      'Compare unexpected "updated" attachments against the original thread and confirm with the sender before opening.',
  },
  {
    id: 'social-engineering',
    name: 'Social Engineering Tactics',
    channel: 'Psychological Manipulation',
    summary:
      'Exploiting human trust, fear, urgency, curiosity, or authority to bypass technical security controls.',
    howItWorks:
      'Instead of exploiting software vulnerabilities, attackers script believable pretexts—such as an urgent executive request or fake IT audit—to rush decisions.',
    redFlags: [
      'Artificial deadlines ("within 15 minutes") preventing verification',
      'Secrecy demands ("handle confidentially, do not call")',
      'Flattery, fear of penalty, or too-good-to-be-true rewards',
    ],
    example: '"I am stuck in a board meeting—buy 5 gift cards urgently and email me the codes."',
    defense:
      'Pause whenever a message creates sudden panic or asks you to bypass established verification steps.',
  },
];

export const PROTECTION_CHECKLIST = [
  {
    title: 'Password Security: Unique Passwords + Password Manager',
    detail:
      'Use long, unique passphrases for every account. Password managers block credential stuffing and refuse to auto-fill passwords on misspelled phishing domains.',
  },
  {
    title: 'Two-Factor Authentication (FIDO2 / Authenticator Apps)',
    detail:
      'Enable 2FA everywhere. Prefer hardware security keys or passkeys (FIDO2/WebAuthn) and authenticator apps over SMS codes, and never share OTPs or approve unexpected push prompts.',
  },
  {
    title: 'SPF, DKIM, and DMARC Email Authentication',
    detail:
      'SPF lists authorized sending IP addresses, DKIM signs email contents cryptographically, and DMARC enforces alignment between the visible From domain and authenticated headers.',
  },
  {
    title: 'Navigate via Bookmarks, Never Urgent Links',
    detail:
      'When an alert claims your bank, payroll, or cloud account needs attention, close the message and open your saved bookmark manually.',
  },
  {
    title: 'Inspect the Registered Domain Right-to-Left',
    detail:
      'Locate the first single "/" after "https://". The registered domain sits immediately to its left—ignore distracting brand words earlier in subdomains.',
  },
  {
    title: 'Verify Financial & Attachment Requests Out-of-Band',
    detail:
      'Confirm wire changes, invoice updates, or macro-enabled spreadsheets via a known internal phone directory or direct voice call.',
  },
];
