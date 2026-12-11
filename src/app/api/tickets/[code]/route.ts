import { getTicket, ticketQrSvg } from "@/lib/ticket";
import { formatDate, formatTime } from "@/lib/dates";

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
function clip(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

// GET /api/tickets/:code — downloadable ticket (SVG image with QR code).
// The registration code is random and unguessable, so knowing it is what grants access.
export async function GET(_req: Request, ctx: RouteContext<"/api/tickets/[code]">) {
  const { code } = await ctx.params;
  const reg = await getTicket(code);
  if (!reg) return new Response("Ticket not found", { status: 404 });

  const color = reg.event.landingPage?.primaryColor ?? "#2563eb";
  const where = reg.event.mode === "ONLINE" ? "Online event" : reg.event.venue ?? "";
  const qr = (await ticketQrSvg(reg.code)).replace("<svg ", '<svg x="560" y="70" width="200" height="200" ');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="340" viewBox="0 0 800 340" font-family="Arial, Helvetica, sans-serif">
  <rect width="800" height="340" rx="24" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
  <rect width="800" height="56" rx="24" fill="${color}"/>
  <rect y="32" width="800" height="24" fill="${color}"/>
  <text x="32" y="37" fill="#ffffff" font-size="18" font-weight="bold">EVENT TICKET</text>
  <text x="768" y="37" fill="#ffffff" font-size="16" text-anchor="end">${esc(reg.ticketCategory.name)}</text>
  <text x="32" y="104" fill="#0f172a" font-size="26" font-weight="bold">${esc(clip(reg.event.name, 34))}</text>
  <text x="32" y="150" fill="#64748b" font-size="13">ATTENDEE</text>
  <text x="32" y="172" fill="#0f172a" font-size="18">${esc(clip(reg.name, 40))}</text>
  <text x="32" y="210" fill="#64748b" font-size="13">WHEN</text>
  <text x="32" y="232" fill="#0f172a" font-size="16">${esc(formatDate(reg.event.startAt))} · ${esc(formatTime(reg.event.startAt))} IST</text>
  <text x="32" y="270" fill="#64748b" font-size="13">WHERE</text>
  <text x="32" y="292" fill="#0f172a" font-size="16">${esc(clip(where, 52))}</text>
  <line x1="530" y1="70" x2="530" y2="310" stroke="#cbd5e1" stroke-dasharray="6 6"/>
  ${qr}
  <text x="660" y="300" fill="#0f172a" font-size="16" font-family="monospace" font-weight="bold" text-anchor="middle">${esc(reg.code)}</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="ticket-${reg.code}.svg"`,
      "Cache-Control": "private, no-store",
    },
  });
}
