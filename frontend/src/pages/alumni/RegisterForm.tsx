import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FiAlertCircle, FiCheck, FiChevronDown, FiUserPlus } from 'react-icons/fi'
import { Button } from '@/components/ui'
import { cn, easeSmooth } from '@/lib'
import { registerAlumnus } from '@/services/alumniService'
import type { AlumniChapter, AlumniRegistration } from '@/types/alumni'

type FieldName = keyof AlumniRegistration
type Errors = Partial<Record<FieldName, string>>
type Status = 'idle' | 'sending' | 'sent' | 'failed'

const EMPTY: AlumniRegistration = { name: '', email: '', phone: '', programme: '', yearOfPassing: '', occupation: '', city: '', chapter: '' }
/** The required fields in form order: after a failed check, the first one with a problem gets the focus. */
const REQUIRED: FieldName[] = ['name', 'email', 'phone', 'programme', 'yearOfPassing']

function validate(values: AlumniRegistration): Errors {
  const errors: Errors = {}
  const phoneDigits = values.phone.replace(/\D/g, '')
  const year = Number(values.yearOfPassing.trim())

  if (values.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Please enter a valid email address.'
  if (phoneDigits.length < 10 || phoneDigits.length > 13) errors.phone = 'Please enter a valid phone number.'
  if (!values.programme.trim()) errors.programme = 'Please enter the programme you studied.'
  if (!/^\d{4}$/.test(values.yearOfPassing.trim()) || year < 1900 || year > new Date().getFullYear()) {
    errors.yearOfPassing = 'Please enter the year you passed out, e.g. 2015.'
  }

  return errors
}

/**
 * The alumni registration form, in a white card: name, email, phone, programme, year of passing, then (optional) job,
 * city and the chapter to join. Problems are shown under each field when Register is pressed, and the first one gets
 * the focus; a field's message goes as soon as it is edited. After sending, a thank-you note takes the form's place.
 */
export function RegisterForm({ chapters }: { chapters: AlumniChapter[] }) {
  const baseId = useId()
  const [values, setValues] = useState<AlumniRegistration>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [registered, setRegistered] = useState<AlumniRegistration | null>(null)
  const sending = status === 'sending'

  const update = (name: FieldName, value: string) => {
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  /** What every field needs: its id and name, its value, the change handler and its error message. */
  const field = (name: FieldName) => ({
    id: `${baseId}-${name}`,
    name,
    value: values[name],
    error: errors[name],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => update(name, event.target.value),
  })

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return

    const form = event.currentTarget
    const found = validate(values)
    setErrors(found)

    const first = REQUIRED.find((name) => found[name])
    if (first) {
      const input = form.elements.namedItem(first)
      if (input instanceof HTMLElement) input.focus()
      return
    }

    const registration = { ...values }
    for (const name of Object.keys(registration) as FieldName[]) registration[name] = registration[name].trim()

    setStatus('sending')
    try {
      await registerAlumnus(registration)
      setRegistered(registration)
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  const startAgain = () => {
    setValues(EMPTY)
    setErrors({})
    setRegistered(null)
    setStatus('idle')
  }

  const chapterName = chapters.find((chapter) => chapter.id === registered?.chapter)?.name

  return (
    <div className="rounded-2xl bg-white p-6 shadow-2xl shadow-black/20 sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {status === 'sent' && registered ? (
          <ThankYou key="sent" registration={registered} chapterName={chapterName} onStartAgain={startAgain} />
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={handleSubmit}
            aria-busy={sending}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
          >
            <h3 className="text-xl sm:text-2xl">Alumni registration</h3>
            <p className="mt-1 text-sm">
              It takes about a minute. Fields marked <span className="text-red-500">*</span> are required.
            </p>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <TextField label="Full name" autoComplete="name" className="sm:col-span-2" {...field('name')} />
              <TextField label="Email address" type="email" autoComplete="email" {...field('email')} />
              <TextField label="Phone number" type="tel" inputMode="tel" autoComplete="tel" {...field('phone')} />
              <TextField label="Programme studied" placeholder="e.g. B.Com." {...field('programme')} />
              <TextField label="Year of passing" inputMode="numeric" maxLength={4} placeholder="e.g. 2015" {...field('yearOfPassing')} />
              <TextField label="Current job or organisation" optional autoComplete="organization" {...field('occupation')} />
              <TextField label="City you live in" optional autoComplete="address-level2" {...field('city')} />
              <SelectField label="Chapter you would like to join" optional className="sm:col-span-2" {...field('chapter')}>
                <option value="">No chapter for now</option>
                {chapters.map((chapter) => (
                  <option key={chapter.id} value={chapter.id}>
                    {chapter.name}
                  </option>
                ))}
              </SelectField>
            </div>

            {status === 'failed' && (
              <p role="alert" className="mt-6 flex items-start gap-2 rounded-md bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                <FiAlertCircle aria-hidden className="mt-0.5 shrink-0" />
                We could not send your registration. Please try again.
              </p>
            )}

            <Button type="submit" disabled={sending} className="mt-7 w-full disabled:cursor-wait disabled:opacity-80">
              {sending ? (
                <>
                  <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Registering...
                </>
              ) : (
                <>
                  <FiUserPlus aria-hidden />
                  Register as alumni
                </>
              )}
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------- Fields ----------

const boxClass = (error?: string) =>
  cn(
    'block h-12 w-full rounded-lg border bg-surface/60 px-4 text-sm text-heading transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-body/50 focus:bg-white focus:ring-4 focus:outline-none',
    error ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-line hover:border-primary/40 focus:border-primary focus:ring-primary/10',
  )

interface FieldProps {
  id: string
  label: string
  /** Not required: "(optional)" after the label instead of a red star. */
  optional?: boolean
  error?: string
  className?: string
}

/** The label above the box, and the error message under it. */
function FieldFrame({ id, label, optional, error, className, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-heading">
        {label}
        {optional ? <span className="font-normal text-body"> (optional)</span> : <span aria-hidden className="text-red-500"> *</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
          <FiAlertCircle aria-hidden className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}

/** Links a box to its error message for screen readers. */
const errorAttributes = (id: string, error?: string) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `${id}-error` : undefined,
})

function TextField({ id, label, optional, error, className, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldFrame id={id} label={label} optional={optional} error={error} className={className}>
      <input id={id} required={!optional} {...errorAttributes(id, error)} {...rest} className={boxClass(error)} />
    </FieldFrame>
  )
}

function SelectField({ id, label, optional, error, className, children, ...rest }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <FieldFrame id={id} label={label} optional={optional} error={error} className={className}>
      <div className="relative">
        <select id={id} required={!optional} {...errorAttributes(id, error)} {...rest} className={cn(boxClass(error), 'cursor-pointer appearance-none pr-10')}>
          {children}
        </select>
        <FiChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-body" />
      </div>
    </FieldFrame>
  )
}

// ---------- After sending ----------

interface ThankYouProps {
  registration: AlumniRegistration
  chapterName?: string
  onStartAgain: () => void
}

function ThankYou({ registration, chapterName, onStartAgain }: ThankYouProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstName = registration.name.split(/\s+/)[0]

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
      className="flex flex-col items-center py-12 text-center"
    >
      <span className="grid h-16 w-16 place-items-center rounded-full bg-linear-to-br from-primary to-secondary text-3xl text-white shadow-lg shadow-primary/30">
        <FiCheck aria-hidden />
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="mt-6 text-2xl outline-none">
        Welcome back, {firstName}!
      </h3>
      <p className="mt-2 max-w-sm text-sm">
        We have received your registration. The Alumni Association will write to{' '}
        <strong className="font-semibold text-heading">{registration.email}</strong>
        {chapterName ? (
          <>
            {' '}
            and let the <strong className="font-semibold text-heading">{chapterName}</strong> know you would like to join
          </>
        ) : null}
        .
      </p>
      <Button variant="outline" size="sm" onClick={onStartAgain} className="mt-7">
        Register another alumnus
      </Button>
    </motion.div>
  )
}
