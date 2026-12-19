"use client"

import { Button } from "@/components/ui/button"

export default function ErrorPage({reset}:{reset:()=>void}) {
  return <main className="mx-auto max-w-xl p-8">
    <h2>We couldn’t load your requests</h2>
    <p className="mb-5">Please try again. Your saved requests haven’t been changed.</p>
    <Button onClick={reset}>Try again</Button>
    <Button variant="link" asChild><a href="/">Back to home</a></Button>
  </main>
}
