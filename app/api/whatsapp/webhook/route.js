import { whatsapp } from "@/lib/whatsapp.mjs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request) {
  return whatsapp().webhook(request);
}

export const POST = GET;
