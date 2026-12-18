import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { DividerList, DividerRow } from '@/components/ui/divider-row'
import { Input } from '@/components/ui/input'
import { TextLink } from '@/components/ui/text-link'
import { Textarea } from '@/components/ui/textarea'

import { SegmentedDemo, ToastDemo } from './demos'

/**
 * Component showcase (ticket #2): every base component and state, on the light page and inside a
 * data-section="dark" band. Hover, pressed and keyboard focus are live: hover, click or Tab.
 * Previews and local only; production returns 404.
 */
export const metadata: Metadata = {
  title: 'Componentes base · Sushi King',
  robots: { index: false, follow: false },
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t border-border-subtle py-10">
      <h3 className="font-serif text-h3">{title}</h3>
      {children}
    </section>
  )
}

function Showcase({ band }: { band: 'claro' | 'escuro' }) {
  const id = (name: string) => `${band}-${name}`
  return (
    <>
      <Group title="Button · 22:35">
        {(['primary', 'secondary', 'ghost'] as const).map((variant) => (
          <div key={variant} className="flex flex-wrap items-center gap-6">
            <Button variant={variant}>Reservar mesa</Button>
            <Button variant={variant} disabled>
              Reservar mesa
            </Button>
            <Button variant={variant} loading>
              Reservar mesa
            </Button>
          </div>
        ))}
      </Group>

      <Group title="Text link · 90:7">
        <div className="flex flex-wrap items-center gap-8">
          <TextLink href="https://maps.google.com" outbound target="_blank">
            Obter direções
          </TextLink>
          <TextLink href="/">Voltar</TextLink>
        </div>
      </Group>

      <Group title="Input · 23:17 e Textarea · 93:342">
        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          <Input
            id={id('telemovel')}
            label="Telemóvel"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+351 9xx xxx xxx"
            helper="Enviamos a confirmação por SMS."
          />
          <Input
            id={id('telemovel-erro')}
            label="Telemóvel"
            type="tel"
            defaultValue="+351 912 345 67"
            error="Número incompleto. Use 9 dígitos."
          />
          <Input id={id('nome')} label="Nome" defaultValue="Ana" disabled />
          <Textarea
            id={id('mensagem')}
            label="Mensagem"
            placeholder="Escreva aqui"
            helper="Até 500 caracteres."
            fieldClassName="md:col-span-2 xl:col-span-1"
          />
        </div>
      </Group>

      <Group title="Divider row · 90:11">
        <DividerList className="max-w-150">
          <DividerRow label="Almoço">12:00 – 15:00</DividerRow>
          <DividerRow label="Jantar">19:00 – 23:00</DividerRow>
          <DividerRow label="Morada">Tv. Ana Plácido 46, Vila Nova de Famalicão</DividerRow>
        </DividerList>
      </Group>

      <Group title="Service toggle · 30:24">
        <div className="flex flex-col gap-4">
          <SegmentedDemo initial="almoco" />
          <SegmentedDemo initial="jantar" />
          <SegmentedDemo initial="jantar" lunchEnded />
        </div>
      </Group>

      <Group title="Toast · 23:72">
        <ToastDemo />
      </Group>
    </>
  )
}

export default function DevUiPage() {
  if (process.env.VERCEL_ENV === 'production') notFound()

  return (
    <main>
      <div className="px-6 pt-16 pb-6 md:px-16">
        <h1 className="font-serif text-mobile-h1 md:text-h1">Componentes base</h1>
        <p className="mt-4 max-w-160 text-fg-muted text-body-m">
          Cada componente e estado, na página clara e numa faixa escura. Passe o rato, clique ou use
          Tab para ver hover, pressed e foco.
        </p>
      </div>
      <div className="px-6 pb-16 md:px-16">
        <h2 className="pb-6 font-serif text-mobile-h2 md:text-h2">Página clara</h2>
        <Showcase band="claro" />
      </div>
      <div data-section="dark" className="bg-canvas px-6 py-16 text-fg md:px-16">
        <h2 className="pb-6 font-serif text-mobile-h2 md:text-h2">Faixa escura</h2>
        <Showcase band="escuro" />
      </div>
    </main>
  )
}
