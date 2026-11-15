import Image from "next/image"

/** Panchayat seal, cropped to a circle. */
export function Logo({ size = 40, priority }: { size?: number; priority?: boolean }) {
  return <Image src="/logo.png" alt="Pakkana Gram Panchayat seal" width={size} height={size} priority={priority} className="rounded-full shrink-0" style={{ width: size, height: size }} />
}
