export const contacts = [
  { name: "Relangi Veera Mahendra", numbers: ["9666 280 286", "9032 672 672"] },
  { name: "Ravada Suresh Kumar", numbers: ["85008 94955"] },
] as const

export function phoneLink(number: string) {
  return "tel:+91" + number.replaceAll(" ", "")
}

export const office = "H.No. 8-91, Street No. 3, Road No. 2, Elephant Enclave, Rampally, Hyderabad 501302, Telangana, India"
export const gstin = "36AWCPR0157R2ZY"
