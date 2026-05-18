import "server-only";
import { Resend } from "resend";
import { formatPrice } from "@/lib/utils";

let _resend: Resend | null = null;
function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}

type OrderEmailItem = {
  name: string;
  variantLabel: string | null;
  quantity: number;
  unitPriceCents: number;
};

export async function sendOrderConfirmationEmail(args: {
  to: string;
  orderId: string;
  items: OrderEmailItem[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  currency: string;
}) {
  const resend = getResend();
  if (!resend) {
    console.log("[email] Skipping send — RESEND_API_KEY not set. Order:", args.orderId);
    return;
  }
  const from = process.env.RESEND_FROM_EMAIL ?? "orders@example.com";

  const rows = args.items
    .map(
      (i) => `
        <tr>
          <td style="padding:8px 0;">
            <strong>${escape(i.name)}</strong>
            ${i.variantLabel ? `<br/><span style="color:#888;font-size:12px;">${escape(i.variantLabel)}</span>` : ""}
            <br/><span style="color:#888;font-size:12px;">Qty ${i.quantity}</span>
          </td>
          <td style="padding:8px 0;text-align:right;font-variant-numeric:tabular-nums;">
            ${formatPrice(i.unitPriceCents * i.quantity, args.currency)}
          </td>
        </tr>`,
    )
    .join("");

  const html = `
    <div style="font-family:-apple-system,Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111;">
      <h1 style="margin:0 0 8px;font-size:24px;">Thanks for your order!</h1>
      <p style="margin:0 0 24px;color:#555;">Order <strong>#${args.orderId.slice(0, 8)}</strong></p>
      <table style="width:100%;border-collapse:collapse;border-top:1px solid #eee;">
        ${rows}
      </table>
      <table style="width:100%;border-collapse:collapse;border-top:1px solid #eee;margin-top:16px;">
        <tr><td style="padding:4px 0;color:#555;">Subtotal</td><td style="padding:4px 0;text-align:right;">${formatPrice(args.subtotalCents, args.currency)}</td></tr>
        <tr><td style="padding:4px 0;color:#555;">Shipping</td><td style="padding:4px 0;text-align:right;">${args.shippingCents === 0 ? "Free" : formatPrice(args.shippingCents, args.currency)}</td></tr>
        <tr><td style="padding:8px 0;font-weight:bold;border-top:1px solid #eee;">Total</td><td style="padding:8px 0;text-align:right;font-weight:bold;border-top:1px solid #eee;">${formatPrice(args.totalCents, args.currency)}</td></tr>
      </table>
      <p style="margin-top:24px;color:#888;font-size:12px;">We'll send another email when your order ships.</p>
    </div>`;

  try {
    await resend.emails.send({
      from,
      to: args.to,
      subject: `Order confirmed — #${args.orderId.slice(0, 8)}`,
      html,
    });
  } catch (err) {
    console.error("[email] Failed to send order confirmation:", err);
  }
}

function escape(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
