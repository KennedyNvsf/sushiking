import { home } from '@/content/home'

/** Placeholder until ticket #4 builds Home from Figma 35:401 / 24:149. */
export default function HomePage() {
  return (
    <section className="flex flex-col justify-center gap-6 px-6 py-24 md:px-20">
      <h1 className="font-serif text-mobile-h1 md:text-h1">{home.heading}</h1>
      <p className="text-fg-muted text-body-l">{home.lead}</p>
    </section>
  )
}
