import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";
import { createAuditLog } from "@/lib/auth";
import { DEFAULT_ADMIN_WHATSAPP_NUMBER } from "@/lib/whatsapp";

const DEFAULT_SETTINGS: Record<string, string> = {
  businessName: "KashiVindhya Tourism & Hospitality",
  adminWhatsAppNumber: DEFAULT_ADMIN_WHATSAPP_NUMBER,
  supportEmail: "concierge@kashivindhya.com",
  supportPhone: "+91 8957798493",
  officeAddress: "D 36/40, Dashashwamedh Ghat Road, Godowlia, Varanasi, Uttar Pradesh 221001",
  cancellationPolicy: "Free cancellation up to 48 hours prior to check-in date. Non-refundable within 48 hours.",
  paymentInstructions: "Please transfer via UPI or NEFT to official KashiVindhya Concierge account. Report transaction reference (UTR) for manual verification.",
  currencyCode: "INR",
  currencySymbol: "₹",
  enableVaranasi: "true",
  enableMirzapur: "true",
  whatsappTemplate: "Hello KashiVindhya Admin,\n\nA new booking enquiry has been received.\n\nBooking Reference: {bookingCode}\nCustomer: {customerName}\nPhone: {phone}\nHotel: {hotel}\nStay: {checkIn} to {checkOut}\nEstimated Amount: {amount}\n\nPlease contact the customer.",
};

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "STAFF");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const settingsRows = await db.systemSetting.findMany();
    const settingsMap = { ...DEFAULT_SETTINGS };

    for (const row of settingsRows) {
      settingsMap[row.key] = row.value;
    }

    return NextResponse.json({
      success: true,
      settings: settingsMap,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch settings", details: String(error) },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "ADMIN");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const json = await req.json();
    const adminUser = auth.adminUser!;

    // Whitelist only approved keys - strictly block any attempt to modify server internals
    const allowedKeys = Object.keys(DEFAULT_SETTINGS);
    const updatedEntries: Record<string, string> = {};

    for (const [key, value] of Object.entries(json)) {
      if (allowedKeys.includes(key) && typeof value === "string") {
        await db.systemSetting.upsert({
          where: { key },
          update: {
            value: value.trim(),
            updatedBy: adminUser.name,
          },
          create: {
            key,
            value: value.trim(),
            updatedBy: adminUser.name,
          },
        });
        updatedEntries[key] = value.trim();
      }
    }

    await createAuditLog({
      adminId: adminUser.id,
      adminEmail: adminUser.email,
      adminName: adminUser.name,
      action: "SETTINGS_UPDATE",
      entityType: "SystemSetting",
      entityId: "SYSTEM",
      details: updatedEntries,
      note: `Updated business settings: ${Object.keys(updatedEntries).join(", ")}`,
    });

    const settingsRows = await db.systemSetting.findMany();
    const settingsMap = { ...DEFAULT_SETTINGS };
    for (const row of settingsRows) {
      settingsMap[row.key] = row.value;
    }

    return NextResponse.json({
      success: true,
      message: "Business settings saved successfully in PostgreSQL.",
      settings: settingsMap,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to save settings", details: String(error) },
      { status: 500 }
    );
  }
}
