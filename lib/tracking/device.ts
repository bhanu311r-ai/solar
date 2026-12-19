import { userAgent } from "next/server"

export function deviceDetails(headers: Headers) {
  const {device, browser, os, isBot} = userAgent({headers})
  const value = (text?:string) => text?.trim().slice(0,100) || null
  const type = isBot ? "other" : device.type === "mobile" || device.type === "tablet"
    ? device.type : device.type ? "other" : /^(Windows|Mac OS|Linux|Chromium OS)/.test(os.name ?? "") ? "desktop" : null
  return {
    device_type:type,
    device_model:device.model === "K" ? null : value(device.model),
    os_name:value(os.name), os_version:value(os.version),
    browser_name:value(browser.name), browser_version:value(browser.version),
  }
}
