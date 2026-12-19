import { randomBytes, scrypt, timingSafeEqual } from "node:crypto"

function derive(password, salt) {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (error, key) => error ? reject(error) : resolve(key))
  })
}

export async function hashPassword(password) {
  const salt = randomBytes(16)
  const key = await derive(password, salt)
  return ["scrypt-v1", salt.toString("hex"), key.toString("hex")].join("$")
}

export async function verifyPassword(password, stored) {
  const [version, salt, hash] = (stored || "").split("$")
  const valid = version === "scrypt-v1" && /^[0-9a-f]{32}$/.test(salt) && /^[0-9a-f]{128}$/.test(hash)
  const key = await derive(password, valid ? Buffer.from(salt,"hex") : Buffer.alloc(16))
  return valid && timingSafeEqual(key, Buffer.from(hash,"hex"))
}
