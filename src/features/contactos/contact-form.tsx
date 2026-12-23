'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Check, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState, useSyncExternalStore } from 'react'
import { useForm, useWatch } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { PrivacyLink } from '@/components/site/privacy-link'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { notify } from '@/components/ui/toast'
import { contactos } from '@/content/contactos'
import { cn } from '@/lib/cn'

import { sendContactMessage } from './actions'
import { lisbonToday } from '@/lib/time/lisbon'

import { type ContactInput, contactSchema, MESSAGE_MAX } from './schema'

/**
 * "Grupos e eventos" form · Figma 93:266 (desktop) / 93:352 (mobile). React Hook Form validates
 * with the same Zod schema as the Server Action; errors show under each field with an icon. The
 * subject chips (4 px radius) are a radio group. A hidden honeypot catches bots. On success the
 * form is replaced by a confirmation that takes focus; failures keep what was typed.
 */
const t = contactos.form

const empty: ContactInput = {
  subject: 'grupo',
  name: '',
  phone: '',
  date: '',
  people: '',
  email: '',
  message: '',
  consent: false,
  website: '',
}

const noSubscribe = () => () => undefined

export function ContactForm() {
  // Today's date for the date picker's minimum, read in the browser (a build-time date would go
  // stale on this static page). The schema enforces it either way.
  const today = useSyncExternalStore(noSubscribe, lisbonToday, () => undefined)

  const reduced = useReducedMotion() ?? false
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: empty,
    mode: 'onTouched',
  })
  const subject = useWatch({ control, name: 'subject' })
  const messageLength = useWatch({ control, name: 'message' }).length

  const onSubmit = handleSubmit(async (values) => {
    const result = await sendContactMessage(values)
    if (result.ok) {
      setSent(true)
      reset(empty)
      return
    }
    if (result.reason === 'invalid') {
      for (const field of result.fields) {
        if (field in empty) setError(field as keyof ContactInput, { type: 'server' })
      }
      return
    }
    notify.error(result.reason === 'rate_limited' ? t.errors.rateLimited : t.errors.failed, {
      label: t.errors.retry,
      onClick: () => void onSubmit(),
    })
  })

  const fade = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
      }

  // Field errors from the schema already carry the Portuguese message; server ones map here.
  const message = (field: keyof typeof t.errors, error?: { message?: string }) =>
    error ? (error.message ?? t.errors[field]) : undefined

  return (
    <AnimatePresence mode="wait" initial={false}>
      {sent ? (
        <motion.div
          key="sent"
          // Takes focus when it appears, so screen readers and keyboards land on the result.
          ref={(element) => {
            element?.focus()
          }}
          tabIndex={-1}
          role="status"
          {...fade}
          transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
          className="flex flex-col items-start gap-4 border-y border-border-subtle py-8 focus-visible:outline-none"
        >
          <p className="flex items-center gap-3 font-serif text-fg text-h3">
            <Check aria-hidden="true" className="size-6 text-status-available" />
            {t.sent.title}
          </p>
          <p className="max-w-110 text-fg-muted text-body-m">{t.sent.body}</p>
          <button
            type="button"
            onClick={() => {
              setSent(false)
            }}
            className="border-b border-fg pb-1 text-label text-fg transition-opacity duration-(--dur-fast) ease-out hover:opacity-70"
          >
            {t.sent.again}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          noValidate
          onSubmit={(event) => {
            void onSubmit(event)
          }}
          {...fade}
          transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
          className="flex flex-col gap-6"
          aria-describedby="contact-privacy"
        >
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5 text-label text-fg">{t.subject.label}</legend>
            <div className="flex flex-wrap gap-2">
              {t.subject.options.map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    'relative flex min-h-11 cursor-pointer items-center rounded-sm border px-4 text-label transition-colors duration-(--dur-fast) ease-out has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
                    subject === option.value
                      ? 'border-fg bg-fg text-fg-inverse'
                      : 'border-border-subtle text-fg hover:border-fg',
                  )}
                >
                  <input
                    type="radio"
                    value={option.value}
                    className="sr-only"
                    {...register('subject')}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-6 md:grid-cols-2 md:gap-4">
            <Input
              id="contact-name"
              label={t.name.label}
              placeholder={t.name.placeholder}
              autoComplete="name"
              error={message('name', errors.name)}
              {...register('name')}
            />
            <Input
              id="contact-phone"
              label={t.phone.label}
              placeholder={t.phone.placeholder}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              error={message('phone', errors.phone)}
              {...register('phone')}
            />
            <Input
              id="contact-date"
              label={t.date.label}
              type="date"
              min={today}
              error={message('date', errors.date)}
              {...register('date')}
            />
            <Input
              id="contact-people"
              label={t.people.label}
              placeholder={t.people.placeholder}
              type="number"
              inputMode="numeric"
              min={1}
              max={200}
              error={message('people', errors.people)}
              {...register('people')}
            />
          </div>
          <Input
            id="contact-email"
            label={t.email.label}
            placeholder={t.email.placeholder}
            type="email"
            autoComplete="email"
            error={message('email', errors.email)}
            {...register('email')}
          />
          <Textarea
            id="contact-message"
            label={t.message.label}
            placeholder={t.message.placeholder}
            maxLength={MESSAGE_MAX}
            helper={`${t.message.helper} ${messageLength}/${MESSAGE_MAX}`}
            error={message('message', errors.message)}
            {...register('message')}
          />

          {/* Honeypot: off-screen and out of the tab order; people never fill it. */}
          <div aria-hidden="true" className="absolute -left-full size-px overflow-hidden">
            <label htmlFor="contact-website">{t.honeypot}</label>
            <input id="contact-website" tabIndex={-1} autoComplete="off" {...register('website')} />
          </div>

          <div className="flex flex-col gap-2">
            <label className="flex cursor-pointer items-start gap-3 text-fg text-body-s">
              <input
                type="checkbox"
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? 'contact-consent-error' : undefined}
                className="mt-0.5 size-5 shrink-0 cursor-pointer accent-fg"
                {...register('consent')}
              />
              {t.consent}
            </label>
            <PrivacyLink className="ml-8" />
            {errors.consent && (
              <p
                id="contact-consent-error"
                className="flex items-center gap-1.5 text-caption text-status-full"
              >
                <X aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2} />
                {message('consent', errors.consent)}
              </p>
            )}
          </div>

          <div className="flex flex-col items-stretch gap-4 md:flex-row md:items-center md:gap-5">
            <Button type="submit" loading={isSubmitting}>
              {t.submit}
            </Button>
            <p id="contact-privacy" className="max-w-65 text-caption text-fg-muted">
              {t.privacy}
            </p>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
