import { z } from "zod"

export const locationSchema = z.object({
  latitude:z.number().min(-90).max(90),
  longitude:z.number().min(-180).max(180),
  location_accuracy:z.number().nonnegative(),
})
export type SiteLocation = z.infer<typeof locationSchema>

export async function locateSite(): Promise<SiteLocation> {
  if (!window.isSecureContext || !navigator.geolocation) throw new Error("Location unavailable")
  const {coords} = await new Promise<GeolocationPosition>((resolve,reject)=>
    navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:true,timeout:10000,maximumAge:0}))
  return locationSchema.parse({latitude:coords.latitude,longitude:coords.longitude,location_accuracy:coords.accuracy})
}
