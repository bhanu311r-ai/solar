import Image from "next/image"

export function CompanyMark() {
  return (
    <Image
      className="hs-mark"
      src="/hs-power-systems.webp"
      alt="H S Power Systems"
      width={700}
      height={495}
      loading="eager"
      unoptimized
    />
  )
}
