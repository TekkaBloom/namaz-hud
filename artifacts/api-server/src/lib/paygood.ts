import crypto from "node:crypto";

export interface PaygoodConfig {
  configured: boolean;
  mode: "sandbox" | "production";
  apiBaseUrl: string;
  checkoutBaseUrl: string;
  apiKey: string | null;
  merchantId: string | null;
}

export function getPaygoodConfig(): PaygoodConfig {
  const apiKey = process.env.PAYGOOD_API_KEY?.trim() || null;
  const merchantId = process.env.PAYGOOD_MERCHANT_ID?.trim() || null;
  const mode: "sandbox" | "production" =
    process.env.PAYGOOD_ENV?.toLowerCase() === "production" ? "production" : "sandbox";

  return {
    configured: Boolean(apiKey && merchantId),
    mode,
    apiBaseUrl: mode === "production" ? "https://api.paygood.co" : "https://api-sandbox.paygood.co",
    checkoutBaseUrl:
      mode === "production" ? "https://checkout.paygood.co" : "https://checkout-sandbox.paygood.co",
    apiKey,
    merchantId,
  };
}

async function paygoodRequest<T>(
  config: PaygoodConfig,
  path: string,
  body: Record<string, unknown>,
  idempotencyKey: string,
): Promise<T> {
  const res = await fetch(`${config.apiBaseUrl}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`PayGood API ${res.status} on ${path}: ${errText.slice(0, 300)}`);
  }

  return (await res.json()) as T;
}

export interface CreatePaygoodDonationParams {
  roomCode: string;
  masjidName: string;
  charityAuthority: string;
  charityRegistrationNumber: string;
  donorFirstName: string;
  donorLastName: string;
  donorEmail: string;
  amountCents: number;
  currency: "USD" | "CAD" | "GBP";
}

export async function createPaygoodDonationInvoice(params: CreatePaygoodDonationParams): Promise<{
  invoiceId: string;
  invoiceNumber: string;
  checkoutUrl: string;
  mode: "sandbox" | "production";
}> {
  const config = getPaygoodConfig();
  if (!config.configured || !config.apiKey || !config.merchantId) {
    throw new Error("PayGood API credentials are not configured.");
  }

  const reqSeed = crypto.randomUUID();

  // 1. Create donor customer record scoped to the merchant
  const customer = await paygoodRequest<{ customerId: string }>(
    config,
    `/merchants/${encodeURIComponent(config.merchantId)}/customers`,
    {
      entityType: "individual",
      firstName: params.donorFirstName.trim(),
      lastName: params.donorLastName.trim(),
      email: params.donorEmail.trim(),
    },
    `noorhud-cust-${reqSeed}`,
  );

  // 2. Create draft invoice referencing the officially registered masjid
  const dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const draft = await paygoodRequest<{ invoiceId?: string; id?: string }>(
    config,
    "/invoices",
    {
      merchantId: config.merchantId,
      customerId: customer.customerId,
      currency: params.currency,
      lineItems: [
        {
          kind: "manual_adjustment",
          description: `Masjid Donation — ${params.masjidName} (${params.charityAuthority} #${params.charityRegistrationNumber})`,
          amount: params.amountCents,
        },
      ],
      dueDate,
      acceptedPaymentMethods: ["card"],
      metadata: {
        source: "noorhud",
        roomCode: params.roomCode,
        masjidName: params.masjidName.slice(0, 120),
        charityAuthority: params.charityAuthority.slice(0, 120),
        charityRegistrationNumber: params.charityRegistrationNumber.slice(0, 64),
      },
    },
    `noorhud-inv-${reqSeed}`,
  );

  const invoiceId = draft.invoiceId ?? draft.id;
  if (!invoiceId) {
    throw new Error("PayGood did not return an invoiceId.");
  }

  // 3. Send/activate invoice to obtain the PCI-compliant hosted checkout URL slug
  const sent = await paygoodRequest<{
    invoiceId: string;
    invoiceNumber?: string;
    invoiceUrlSlug?: string;
  }>(
    config,
    `/invoices/${encodeURIComponent(invoiceId)}/send`,
    {
      merchantId: config.merchantId,
    },
    `noorhud-send-${reqSeed}`,
  );

  const slug = sent.invoiceUrlSlug;
  if (!slug) {
    throw new Error("PayGood did not return an invoiceUrlSlug for hosted checkout.");
  }

  return {
    invoiceId: sent.invoiceId || invoiceId,
    invoiceNumber: sent.invoiceNumber || invoiceId,
    checkoutUrl: `${config.checkoutBaseUrl}/invoices/${slug}`,
    mode: config.mode,
  };
}
