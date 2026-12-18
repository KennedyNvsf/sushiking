'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Segmented, type SegmentedOption } from '@/components/ui/segmented'
import { notify } from '@/components/ui/toast'

type Service = 'almoco' | 'jantar'

const services = (lunchEnded: boolean): SegmentedOption<Service>[] => [
  {
    value: 'almoco',
    label: 'Almoço',
    description: lunchEnded ? 'Terminou' : '12:00 – 15:00',
    disabled: lunchEnded,
  },
  { value: 'jantar', label: 'Jantar', description: '19:00 – 23:00' },
]

export function SegmentedDemo({
  initial,
  lunchEnded = false,
}: {
  initial: Service
  lunchEnded?: boolean
}) {
  const [value, setValue] = useState<Service>(initial)
  return (
    <Segmented
      label="Serviço"
      options={services(lunchEnded)}
      value={value}
      onValueChange={setValue}
      className="w-full max-w-86"
    />
  )
}

export function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-4">
      <Button variant="secondary" onClick={() => notify.success('Ronda 3 enviada para a cozinha.')}>
        Sucesso
      </Button>
      <Button
        variant="secondary"
        onClick={() => notify.info('Esta hora acabou de esgotar. Experimente 20:30.')}
      >
        Informação
      </Button>
      <Button
        variant="secondary"
        onClick={() => {
          const id = notify.error('Sem ligação. A sua ronda não foi enviada.', {
            label: 'Tentar',
            onClick: () => {
              notify.dismiss(id)
            },
          })
        }}
      >
        Erro
      </Button>
    </div>
  )
}
