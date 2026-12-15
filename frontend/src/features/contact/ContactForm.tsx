import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, InputHTMLAttributes } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FiAlertCircle, FiChevronDown, FiSend } from 'react-icons/fi'
import { BlurFade, Button, TextReveal } from '@/components/ui'
import { cn, easeSmooth } from '@/lib'
import { ApiError } from '@/services/api'
import { getFormToken, sendEnquiry } from '@/services/contactService'
import type { ContactContent, Enquiry } from '@/types/contact'
import { Captcha } from './Captcha'
import { matchesCaptcha, newCaptchaCode } from './captchaCode'
import { PaperPlaneTrail } from './PaperPlaneTrail'

type FieldName = keyof Enquiry | 'captcha'
type Errors = Partial<Record<FieldName, string>>
/** failed: not sent (try again); limited: the backend turned it away after several messages in a short time. */
type Status = 'idle' | 'sending' | 'sent' | 'failed' | 'limited'

const MESSAGE_MAX = 1000
const EMPTY: Enquiry = { name: '', email: '', phone: '', subject: '', message: '' }
/** The order of the fields on the form: after a failed check, the first one with a problem gets the focus. */
const FIELD_ORDER: FieldName[] = ['name', 'email', 'phone', 'subject', 'message', 'captcha']

function validate(values: Enquiry, answer: string, code: string): Errors {
  const errors: Errors = {}
  const phoneDigits = values.phone.replace(/\D/g, '')

  const email = values.email.trim()

  if (values.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Please enter a valid email address.'
  if (phoneDigits.length < 10 || phoneDigits.length > 13) errors.phone = 'Please enter a valid phone number.'
  if (!values.subject) errors.subject = 'Please choose a subject.'
  if (values.message.trim().length < 10) errors.message = 'Please write a few words about your enquiry.'
  if (!answer.trim()) errors.captcha = 'Please type the code in the picture.'
  else if (!matchesCaptcha(answer, code)) errors.captcha = 'The code did not match. Please try this new one.'

  return errors
}

/**
 * The right column of the Contact Us page: name, email, phone, subject and message, a security check, then Send.
 * Email is optional (the office replies by phone then). Problems are shown under each field when Send is pressed (and
 * the first one gets the focus); a field's message goes away as soon as it is edited.
 *
 * Against spam, besides the picture code: the form asks the backend for a "ticket" when it appears (the backend can
 * then tell a message sent seconds later from one a bot sends at once), and it holds a hidden trap box that people
 * never see but bots fill in. The backend labels each message "genuine" or "spam". While sending, the paper plane beside the title takes off; then a thank-you note
 * with a tick that draws itself takes the form's place.
 */
export function ContactForm({ content }: { content: ContactContent['form'] }) {
  const baseId = useId()
  const [values, setValues] = useState<Enquiry>(EMPTY)
  const [answer, setAnswer] = useState('')
  const [code, setCode] = useState(newCaptchaCode)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [sentTo, setSentTo] = useState<Enquiry | null>(null)
  const token = useRef<string | null>(null)
  const sending = status === 'sending'
  const fieldId = (name: FieldName) => `${baseId}-${name}`

  // A new ticket when the form appears, and again before each new try. If the backend cannot be reached there is
  // none, and pressing Send shows the "could not send" note.
  const renewToken = useCallback(() => {
    token.current = null
    getFormToken()
      .then((value) => {
        token.current = value
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    renewToken()
  }, [renewToken])

  const update = (name: keyof Enquiry, value: string) => {
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const updateAnswer = (value: string) => {
    setAnswer(value)
    if (errors.captcha) setErrors((current) => ({ ...current, captcha: undefined }))
  }

  const newCode = () => {
    setCode(newCaptchaCode())
    setAnswer('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return

    const form = event.currentTarget
    const found = validate(values, answer, code)
    setErrors(found)

    const first = FIELD_ORDER.find((name) => found[name])
    if (first) {
      // A wrong code is not tried again: the visitor gets a fresh picture.
      if (found.captcha && answer.trim()) newCode()
      const field = form.elements.namedItem(first)
      if (field instanceof HTMLElement) field.focus()
      return
    }

    const enquiry: Enquiry = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      subject: values.subject,
      message: values.message.trim(),
    }

    const ticket = token.current
    const trap = form.elements.namedItem('homepage')
    const homepage = trap instanceof HTMLInputElement ? trap.value : ''

    const fail = (next: Status) => {
      setStatus(next)
      newCode()
      renewToken()
    }

    if (!ticket) {
      fail('failed')
      return
    }

    setStatus('sending')
    try {
      // Gives the paper plane time to take off, even when the answer comes back at once.
      await Promise.all([sendEnquiry(enquiry, { token: ticket, homepage }), new Promise((resolve) => setTimeout(resolve, 900))])
      setSentTo(enquiry)
      setStatus('sent')
    } catch (error) {
      fail(error instanceof ApiError && error.code === 'rate' ? 'limited' : 'failed')
    }
  }

  const startAgain = () => {
    setValues(EMPTY)
    setErrors({})
    setSentTo(null)
    newCode()
    renewToken()
    setStatus('idle')
  }

  return (
    <BlurFade delay={0.1} inView={false} className="min-w-0">
      <div className="relative flex h-full flex-col rounded-lg bg-white p-6 pt-8 shadow-lg ring-1 shadow-primary/5 ring-line sm:p-8 sm:pt-10">
        <span aria-hidden className="absolute inset-x-0 top-0 h-1 rounded-t-lg bg-linear-to-r from-primary to-secondary" />

        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold tracking-widest text-primary uppercase">Contact form</p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl">
              <TextReveal text={content.title} inView={false} delay={0.2} />
            </h2>
            {content.description && <p className="mt-2 max-w-lg text-sm">{content.description}</p>}
          </div>
          <PaperPlaneTrail away={sending || status === 'sent'} className="-mt-3 hidden shrink-0 md:block" />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {status === 'sent' && sentTo ? (
            <SentNote key="sent" enquiry={sentTo} onStartAgain={startAgain} />
          ) : (
            <motion.form
              key="form"
              noValidate
              onSubmit={handleSubmit}
              aria-busy={sending}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
              className="mt-8 flex flex-1 flex-col gap-5"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  id={fieldId('name')}
                  name="name"
                  label="Full name"
                  autoComplete="name"
                  value={values.name}
                  onValueChange={(value) => update('name', value)}
                  error={errors.name}
                />
                <TextField
                  id={fieldId('email')}
                  name="email"
                  type="email"
                  label="Email address"
                  optional
                  autoComplete="email"
                  value={values.email}
                  onValueChange={(value) => update('email', value)}
                  error={errors.email}
                />
                <TextField
                  id={fieldId('phone')}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  label="Phone number"
                  autoComplete="tel"
                  value={values.phone}
                  onValueChange={(value) => update('phone', value)}
                  error={errors.phone}
                />
                <SelectField
                  id={fieldId('subject')}
                  name="subject"
                  label="Subject"
                  options={content.subjects}
                  value={values.subject}
                  onValueChange={(value) => update('subject', value)}
                  error={errors.subject}
                />
              </div>

              <MessageField
                id={fieldId('message')}
                value={values.message}
                onValueChange={(value) => update('message', value)}
                error={errors.message}
              />

              {/* A trap for spam bots: people never see it (clipped to nothing, left out for screen readers and the Tab
                  key), but a bot fills in every box it finds. Its name is one browsers do not fill in themselves. */}
              <div aria-hidden className="sr-only">
                <label htmlFor={`${baseId}-homepage`}>Leave this box empty</label>
                <input id={`${baseId}-homepage`} name="homepage" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
              </div>

              <Captcha
                id={fieldId('captcha')}
                name="captcha"
                code={code}
                onRefresh={newCode}
                value={answer}
                onChange={updateAnswer}
                error={errors.captcha}
              />

              {(status === 'failed' || status === 'limited') && (
                <p role="alert" className="flex items-start gap-2 rounded-md bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  <FiAlertCircle aria-hidden className="mt-0.5 shrink-0" />
                  {status === 'limited'
                    ? 'You have sent several messages in a short time. Please try again later, or call the college office.'
                    : 'We could not send your message. Please try again, or call the college office.'}
                </p>
              )}

              <div className="flex flex-col-reverse gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-body">
                  Fields marked <span className="text-red-500">*</span> are required.
                </p>
                <Button type="submit" disabled={sending} className="min-w-44 disabled:cursor-wait disabled:opacity-80">
                  {sending ? (
                    <>
                      <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <FiSend aria-hidden />
                      Send message
                    </>
                  )}
                </Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </BlurFade>
  )
}

// ---------- Fields ----------
// Each label sits inside its box: large while the box is empty, then it moves up and shrinks as the visitor types
// (placeholder=" " lets CSS tell an empty box from a filled one).

const boxClass = (error?: string) =>
  cn(
    'peer block w-full rounded-lg border bg-surface/60 px-4 text-sm text-heading transition-[border-color,background-color,box-shadow] duration-200 focus:bg-white focus:ring-4 focus:outline-none',
    error ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-line hover:border-primary/40 focus:border-primary focus:ring-primary/10',
  )

const labelClass =
  'pointer-events-none absolute left-4 top-2 text-[11px] font-medium text-body transition-all duration-200 peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-primary'

/** A field's label: with a red star, or with "(optional)" for a field that may be left empty. */
function Label({ htmlFor, text, optional, className }: { htmlFor: string; text: string; optional?: boolean; className?: string }) {
  return (
    <label htmlFor={htmlFor} className={cn(labelClass, className)}>
      {text}{' '}
      {optional ? <span className="font-normal text-body/70">(optional)</span> : <span aria-hidden className="text-red-500">*</span>}
    </label>
  )
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <motion.p
      id={id}
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
    >
      <FiAlertCircle aria-hidden className="shrink-0" />
      {message}
    </motion.p>
  )
}

/** What every field gets: the parts the visitor sees and the parts screen readers use. */
const describedBy = (id: string, error?: string) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `${id}-error` : undefined,
})

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  id: string
  label: string
  value: string
  onValueChange: (value: string) => void
  error?: string
  /** May be left empty: no star, "(optional)" after the label. */
  optional?: boolean
}

function TextField({ id, label, value, onValueChange, error, optional, type = 'text', ...rest }: TextFieldProps) {
  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          placeholder=" "
          required={!optional}
          {...describedBy(id, error)}
          {...rest}
          className={cn(boxClass(error), 'h-14 pt-5 pb-1.5')}
        />
        <Label htmlFor={id} text={label} optional={optional} className="peer-placeholder-shown:top-[1.1rem] peer-placeholder-shown:text-sm" />
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  )
}

interface SelectFieldProps {
  id: string
  name: string
  label: string
  options: string[]
  value: string
  onValueChange: (value: string) => void
  error?: string
}

function SelectField({ id, name, label, options, value, onValueChange, error }: SelectFieldProps) {
  return (
    <div>
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          required
          {...describedBy(id, error)}
          className={cn(boxClass(error), 'h-14 cursor-pointer appearance-none pt-5 pr-10 pb-1.5', !value && 'text-body/70')}
        >
          <option value="" disabled>
            Choose a subject
          </option>
          {options.map((option) => (
            <option key={option} value={option} className="text-heading">
              {option}
            </option>
          ))}
        </select>
        <Label htmlFor={id} text={label} />
        <FiChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-body transition-transform duration-300 peer-focus:rotate-180 peer-focus:text-primary"
        />
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  )
}

interface MessageFieldProps {
  id: string
  value: string
  onValueChange: (value: string) => void
  error?: string
}

/** The message box grows to fill the space left in the column, so the form lines up with the contact panel. */
function MessageField({ id, value, onValueChange, error }: MessageFieldProps) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="relative flex flex-1 flex-col">
        <textarea
          id={id}
          name="message"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          placeholder=" "
          required
          maxLength={MESSAGE_MAX}
          rows={5}
          {...describedBy(id, error)}
          className={cn(boxClass(error), 'min-h-36 flex-1 resize-none pt-7 pb-7')}
        />
        <Label htmlFor={id} text="Your message" className="peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm" />
        <span aria-hidden className="pointer-events-none absolute right-4 bottom-2.5 text-[11px] text-body/80 tabular-nums">
          {value.length} / {MESSAGE_MAX}
        </span>
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  )
}

// ---------- After sending ----------

function SentNote({ enquiry, onStartAgain }: { enquiry: Enquiry; onStartAgain: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstName = enquiry.name.split(/\s+/)[0]

  // Screen reader and keyboard users are taken to the note, since the form they were in has gone.
  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.5, ease: easeSmooth }}
      className="flex flex-1 flex-col items-center justify-center py-14 text-center"
    >
      <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-linear-to-br from-primary to-secondary text-white shadow-lg shadow-primary/30">
        <span aria-hidden className="absolute inset-0 animate-pulse-ring rounded-full bg-primary/40 motion-reduce:hidden" />
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="relative h-9 w-9">
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.3, duration: 0.5, ease: easeSmooth }}
          />
        </svg>
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="mt-6 text-xl outline-none sm:text-2xl">
        Message sent
      </h3>
      <p className="mt-2 max-w-md text-sm">
        Thank you, {firstName}. We have received your message about <strong className="font-semibold text-heading">{enquiry.subject}</strong>{' '}
        and will {enquiry.email ? 'reply to' : 'call you on'}{' '}
        <strong className="font-semibold text-heading">{enquiry.email || enquiry.phone}</strong>.
      </p>
      <Button variant="outline" size="sm" onClick={onStartAgain} className="mt-7">
        Send another message
      </Button>
    </motion.div>
  )
}
