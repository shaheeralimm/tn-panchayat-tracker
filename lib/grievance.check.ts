import assert from "node:assert/strict"
import { newRef, normMobile, validMobile, validateGrievance, validateFiles } from "./grievance.ts"

assert.match(newRef(), /^PKN-[2-9A-Z]{6}$/)
assert.equal(normMobile("+91 98765-43210"), "9876543210")
assert.ok(validMobile("09876543210"))
assert.ok(!validMobile("12345"))
assert.ok(!validMobile("5876543210"))

const ok = { name: "Ravi", mobile: "9876543210", wardId: "w3", category: "Water supply", description: "No water for a week." }
assert.equal(validateGrievance(ok), null)
assert.ok(validateGrievance({ ...ok, wardId: "w99" }))
assert.ok(validateGrievance({ ...ok, description: "short" }))

assert.equal(validateFiles([{ type: "application/pdf", size: 1000 }]), null)
assert.ok(validateFiles([{ type: "image/gif", size: 10 }]))
assert.ok(validateFiles([{ type: "image/png", size: 5 * 1024 * 1024 }]))
assert.ok(validateFiles(Array(4).fill({ type: "image/png", size: 1 })))
console.log("grievance checks passed")
