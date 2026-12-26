import { COMPANY } from "@/data/catalogue";

/** Official business number in international format, digits only. */
export const WHATSAPP_NUMBER = (COMPANY.whatsapp || "254722708420").replace(/\D/g, "");

/** Builds a WhatsApp chat link that works on mobile app, desktop app and web. */
export function whatsappLink(text?: string) {
  const base = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}`;
  return text ? `${base}&text=${encodeURIComponent(text)}` : base;
}

/** Navigate once to WhatsApp; a null noopener return does not indicate popup failure. */
export function openWhatsApp(text?: string) {
  const url = whatsappLink(text);
  window.location.assign(url);
}
