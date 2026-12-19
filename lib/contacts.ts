export const contactNumbers = ["8688367779", "8500894955"].map(number => ({
  href: "tel:+91" + number,
  label: "+91 " + number.slice(0,5) + " " + number.slice(5),
}))
