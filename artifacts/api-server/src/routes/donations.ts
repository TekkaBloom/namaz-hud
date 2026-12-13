import { Router, type IRouter } from "express";
import { db, masjidRoomsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreatePaygoodDonationParams,
  CreatePaygoodDonationBody,
} from "@workspace/api-zod";
import { createPaygoodDonationInvoice, getPaygoodConfig } from "../lib/paygood";

const router: IRouter = Router();

router.get("/paygood/status", (_req, res) => {
  const cfg = getPaygoodConfig();
  res.json({
    configured: cfg.configured,
    mode: cfg.mode,
    provider: "PayGood",
  });
});

router.post("/rooms/:code/donations/paygood", async (req, res) => {
  const paramsParsed = CreatePaygoodDonationParams.safeParse({ code: req.params.code });
  const bodyParsed = CreatePaygoodDonationBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Please enter a valid donor name, email, and donation amount." });
    return;
  }

  const normalizedCode = paramsParsed.data.code.toUpperCase();
  try {
    const [room] = await db
      .select()
      .from(masjidRoomsTable)
      .where(eq(masjidRoomsTable.code, normalizedCode));

    if (!room) {
      res.status(404).json({ error: "Masjid room not found." });
      return;
    }

    if (!room.officialDonationUrl || !room.charityAuthority || !room.charityRegistrationNumber) {
      res.status(400).json({
        error:
          "Donations are disabled for this room because the masjid is not officially registered with a country finance, charity, or religious body.",
      });
      return;
    }

    const cfg = getPaygoodConfig();
    if (!cfg.configured) {
      res.status(503).json({
        error:
          "PayGood API credentials (PAYGOOD_API_KEY and PAYGOOD_MERCHANT_ID) are not configured yet. Add them in Replit Secrets to enable live PayGood checkout.",
      });
      return;
    }

    const invoice = await createPaygoodDonationInvoice({
      roomCode: room.code,
      masjidName: room.name,
      charityAuthority: room.charityAuthority,
      charityRegistrationNumber: room.charityRegistrationNumber,
      donorFirstName: bodyParsed.data.donorFirstName,
      donorLastName: bodyParsed.data.donorLastName,
      donorEmail: bodyParsed.data.donorEmail,
      amountCents: bodyParsed.data.amountCents,
      currency: bodyParsed.data.currency,
    });

    res.status(201).json({
      invoiceId: invoice.invoiceId,
      invoiceNumber: invoice.invoiceNumber,
      checkoutUrl: invoice.checkoutUrl,
      mode: invoice.mode,
      amountCents: bodyParsed.data.amountCents,
      currency: bodyParsed.data.currency,
      masjidName: room.name,
      charityAuthority: room.charityAuthority,
      charityRegistrationNumber: room.charityRegistrationNumber,
    });
  } catch (err) {
    req.log.error({ err, code: normalizedCode }, "PayGood donation creation failed");
    res.status(502).json({
      error: err instanceof Error ? err.message : "Could not reach PayGood API.",
    });
  }
});

export default router;
