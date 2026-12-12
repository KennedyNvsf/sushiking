import { home } from '@/content/home'

export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col justify-center gap-6 px-6">
      <h1 className="font-serif text-mobile-h1 md:text-h1">{home.heading}</h1>
      <p className="text-fg-muted text-body-l">{home.lead}</p>
    </main>
  )
}
