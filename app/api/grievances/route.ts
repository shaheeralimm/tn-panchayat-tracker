import { NextResponse } from "next/server"
import { put } from "@vercel/blob"
import { fail } from "@/lib/api"
import { kvIncrWindow } from "@/lib/kv"
import { validatePhoto } from "@/lib/grievance"
import { firstError, grievanceSchema } from "@/lib/schemas"
import { createGrievance } from "@/lib/store"

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null)
  if (!form) return fail("Invalid form.")
  // Honeypot: real users never fill this hidden field. Pretend success to bots.
  if (form.get("website")) return NextResponse.json({ ticketId: "GRV-0000-000" })

  const parsed = grievanceSchema.safeParse(Object.fromEntries(["citizenName", "mobileNumber", "wardNumber", "category", "subject", "description"].map((k) => [k, form.get(k) ?? ""])))
  if (!parsed.success) return fail(firstError(parsed.error))
  const photo = form.get("photo")
  const file = photo instanceof File && photo.size > 0 ? photo : null
  const photoErr = validatePhoto(file)
  if (photoErr) return fail(photoErr)

  // Rate limit: 5 per hour per IP, 5 per day per mobile.
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim()
  if ((await kvIncrWindow(`rl:ip:${ip}`, 3600)) > 5 || (await kvIncrWindow(`rl:m:${parsed.data.mobileNumber}`, 86400)) > 5)
    return fail("Too many submissions. Please try again later.", 429)

  let photoUrl = ""
  if (file) {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return fail("Photo upload is not available right now. Submit without a photo.", 503)
    // ponytail: blob URLs are public but unguessable (random suffix); use private blobs if this becomes sensitive.
    const blob = await put(`grievances/${crypto.randomUUID()}.${EXT[file.type]}`, file, { access: "public", addRandomSuffix: true, contentType: file.type })
    photoUrl = blob.url
  }
  const g = await createGrievance({ ...parsed.data, photoUrl })
  return NextResponse.json({ ticketId: g.ticketId })
}
