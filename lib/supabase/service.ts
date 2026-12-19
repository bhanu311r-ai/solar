import "server-only"
import { createClient } from "@supabase/supabase-js"


// Server actions only. Never share this client with browser code or session cookies.
export function createServiceClient() {
  const url=process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SECRET_KEY?.trim()
  if (!url || !key) throw new Error("Supabase server key missing")
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
}

