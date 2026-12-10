import "server-only";
import QRCode from "qrcode";
import { prisma } from "./db";

/** A registration looked up by its code, with what the ticket shows. */
export async function getTicket(code: string) {
  return prisma.registration.findUnique({
    where: { code },
    include: {
      ticketCategory: { select: { name: true } },
      event: {
        select: {
          name: true, slug: true, startAt: true, endAt: true, mode: true, venue: true, onlineUrl: true,
          organizerName: true, status: true, bannerUrl: true,
          landingPage: { select: { primaryColor: true } },
        },
      },
    },
  });
}

/** QR code encoding the registration ID, as an inline SVG string. */
export async function ticketQrSvg(code: string) {
  return QRCode.toString(code, { type: "svg", margin: 1, errorCorrectionLevel: "M" });
}
