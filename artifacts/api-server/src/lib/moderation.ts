/**
 * NoorHUD Community Safety & Official Masjid Charity Guardrails
 * - Blocks hate speech, calls for violence/harm, sectarian harassment, and bad-actor abuse
 * - Enforces that any donation link belongs to an official masjid or registered charity site
 *   AND is paired with the country's finance/charity/religious body registration details
 */

const BLOCKED_PATTERNS: RegExp[] = [
  // Calls for violence, harm, or extremism
  /\b(kill|murder|bomb|attack|shoot|stab|burn\s+down|destroy\s+them|hurt\s+them|violence\s+against|terroris[mt]|jihad\s+against\s+civilians|suicide|self[- ]?harm)\b/i,
  // Hate speech & dehumanizing slurs
  /\b(hate\s+(all|the)\s+(muslims|jews|christians|hindus|shias|sunnis|women|immigrants|blacks|whites)|death\s+to\b|subhuman|vermin|infidel\s+dogs|kaffir\s+scum)\b/i,
  // Severe profanity / harassment
  /\b(f+u+c+k+|sh+i+t+|b+i+t+c+h+|c+u+n+t+|n+i+g+g+[ae]+r?|f+a+g+g?o+t?)\b/i,
  // Scam / bad-actor phishing prompts inside prayer spaces
  /\b(send\s+crypto|bitcoin\s+wallet|whatsapp\s+me\s+for\s+money|guaranteed\s+profit|wire\s+transfer\s+now)\b/i,
];

const BLOCKED_URL_HOSTS = new Set([
  // URL shorteners
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "cutt.ly",
  "rb.gy",
  // Informal / personal peer-to-peer payment & unverified social links
  "paypal.me",
  "venmo.com",
  "cash.app",
  "gofundme.com",
  "patreon.com",
  "ko-fi.com",
  "buymeacoffee.com",
  "linktr.ee",
  "wa.me",
  "whatsapp.com",
  "t.me",
  "telegram.me",
]);

function isHostBlocked(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true;
  if (BLOCKED_URL_HOSTS.has(host)) return true;
  for (const blocked of BLOCKED_URL_HOSTS) {
    if (host.endsWith(`.${blocked}`)) return true;
  }
  return false;
}

export function checkCommunitySafety(fields: Array<string | null | undefined>): {
  safe: boolean;
  reason?: string;
} {
  const combined = fields
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .join(" ");

  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(combined)) {
      return {
        safe: false,
        reason:
          "Blocked by NoorHUD Community Safety Filter: content must remain respectful, prayer-focused, and free of hate speech, harassment, or calls for harm.",
      };
    }
  }

  return { safe: true };
}

export function validateOfficialDonationBundle(input: {
  officialDonationUrl?: string | null;
  charityAuthority?: string | null;
  charityRegistrationNumber?: string | null;
  officialRegistryUrl?: string | null;
}): {
  valid: boolean;
  normalizedDonationUrl: string | null;
  normalizedAuthority: string | null;
  normalizedRegNumber: string | null;
  normalizedRegistryUrl: string | null;
  reason?: string;
} {
  const rawDonation = input.officialDonationUrl?.trim() || "";
  const authority = input.charityAuthority?.trim() || "";
  const regNumber = input.charityRegistrationNumber?.trim() || "";
  const rawRegistry = input.officialRegistryUrl?.trim() || "";

  if (!rawDonation) {
    return {
      valid: true,
      normalizedDonationUrl: null,
      normalizedAuthority: authority || null,
      normalizedRegNumber: regNumber || null,
      normalizedRegistryUrl: null,
    };
  }

  let parsedDonation: URL;
  try {
    parsedDonation = new URL(rawDonation);
  } catch {
    return {
      valid: false,
      normalizedDonationUrl: null,
      normalizedAuthority: null,
      normalizedRegNumber: null,
      normalizedRegistryUrl: null,
      reason: "Official donation link must be a valid https:// URL from the masjid's official website or registered charity site.",
    };
  }

  if (parsedDonation.protocol !== "https:") {
    return {
      valid: false,
      normalizedDonationUrl: null,
      normalizedAuthority: null,
      normalizedRegNumber: null,
      normalizedRegistryUrl: null,
      reason: "Official masjid and charity donation links must use secure https://.",
    };
  }

  if (isHostBlocked(parsedDonation.hostname)) {
    return {
      valid: false,
      normalizedDonationUrl: null,
      normalizedAuthority: null,
      normalizedRegNumber: null,
      normalizedRegistryUrl: null,
      reason:
        "Personal payment links, informal fundraisers, IP links, and URL shorteners are blocked. Use the masjid's official website or a registered charity's official site.",
    };
  }

  // Require country finance/charity/religious body registration details when a donation URL is attached
  if (authority.length < 3 || regNumber.length < 2) {
    return {
      valid: false,
      normalizedDonationUrl: null,
      normalizedAuthority: null,
      normalizedRegNumber: null,
      normalizedRegistryUrl: null,
      reason:
        "To enable donations, the masjid must provide its official country charity/finance/religious regulatory body (e.g. Charity Commission UK, IRS 501(c)(3), JAKIM, CRA, ACNC) and its official registration number.",
    };
  }

  let normalizedRegistryUrl: string | null = null;
  if (rawRegistry) {
    try {
      const parsedRegistry = new URL(rawRegistry);
      if (parsedRegistry.protocol !== "https:" || isHostBlocked(parsedRegistry.hostname)) {
        return {
          valid: false,
          normalizedDonationUrl: null,
          normalizedAuthority: null,
          normalizedRegNumber: null,
          normalizedRegistryUrl: null,
          reason: "Public registry lookup link must be a valid https:// official government or charity registry URL.",
        };
      }
      normalizedRegistryUrl = parsedRegistry.toString();
    } catch {
      return {
        valid: false,
        normalizedDonationUrl: null,
        normalizedAuthority: null,
        normalizedRegNumber: null,
        normalizedRegistryUrl: null,
        reason: "Public registry lookup link must be a valid https:// URL.",
      };
    }
  }

  return {
    valid: true,
    normalizedDonationUrl: parsedDonation.toString(),
    normalizedAuthority: authority,
    normalizedRegNumber: regNumber,
    normalizedRegistryUrl,
  };
}
