import { whatsapp } from "@/lib/whatsapp.mjs";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request) {
  return whatsapp().exchange(request);
}
