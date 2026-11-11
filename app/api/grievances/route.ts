import { NextResponse } from "next/server"
import { put } from "@vercel/blob"
import { randomUUID } from "node:crypto"
import { addGrievance } from "@/lib/store"
import { kvIncrWindow } from "@/lib/kv"
import { newRef, normMobile, validateFiles, validateGrievance } from "@/lib/grievance"
import type { Attachment, Grievance } from "@/lib/types"

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status })
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" }

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null)
  if (!form) return bad("Invalid form.")

  // Honeypot: real users never fill this hidden field. Pretend success to bots.
  if (form.get("website")) return NextResponse.json({ id: "PKN-000000" })

  const text = (k: string) => String(form.get(k) ?? "")
  const f = {
    name: text("name"),
    mobile: text("mobile"),
    wardId: text("wardId"),
    category: text("category"),
    description: text("description"),
  }
  const files = form.getAll("files").filter((x): x is File => x instanceof File && x.size > 0)

  const err = validateGrievance(f) ?? validateFiles(files)
  if (err) return bad(err)

  // Rate limit: 5 per hour per IP, 5 per day per mobile.
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim()
  const mobile = normMobile(f.mobile)
  if ((await kvIncrWindow(`rl:ip:${ip}`, 3600)) > 5 || (await kvIncrWindow(`rl:m:${mobile}`, 86400)) > 5)
    return bad("Too many submissions. Please try again later.", 429)

  if (files.length && !process.env.BLOB_READ_WRITE_TOKEN) return bad("Attachments are not available right now.", 503)

  const id = newRef()
  const attachments: Attachment[] = []
  for (const file of files) {
    // ponytail: blob URLs are public but unguessable (random suffix); use private blobs if this becomes sensitive.
    const blob = await put(`grievances/${id}/${randomUUID()}.${EXT[file.type]}`, file, {
      access: "public",
      addRandomSuffix: true,
      contentType: file.type,
    })
    attachments.push({ url: blob.url, name: file.name.slice(0, 100), type: file.type, size: file.size })
  }

  const now = new Date().toISOString()
  const g: Grievance = {
    id,
    name: f.name.trim(),
    mobile,
    wardId: f.wardId,
    category: f.category,
    description: f.description.trim(),
    attachments,
    status: "received",
    reply: "",
    createdAt: now,
    updatedAt: now,
  }
  await addGrievance(g)
  return NextResponse.json({ id })
}
