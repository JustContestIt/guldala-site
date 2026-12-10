import { crmPhoto } from "@/lib/crm";

// A variety's photo uploaded on the CRM's Склад (content/variety-photos.ts photosOf), passed through from the CRM:
// next/image reads it here and keeps its resized copies. A name never repeats, so the file may be kept for good
export async function GET(_: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await params;
  // the CRM checks the same; here it keeps anything else out of the address we ask
  if (!/^[a-z0-9-]{1,60}$/.test(slug) || !/^[0-9a-z]{1,30}\.jpg$/.test(file)) return new Response(null, { status: 404 });
  const res = await crmPhoto(slug, file).catch(() => null);
  if (!res?.ok) return new Response(null, { status: 404 });
  return new Response(res.body, {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
