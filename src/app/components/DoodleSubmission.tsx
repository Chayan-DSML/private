import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { DOODLE_MATERIALS } from '../../../shared/doodleCompetition.js'
import { postForm, postJson } from '../api'

const inputStyle = 'min-h-11 w-full min-w-0 rounded-lg border border-slate-500 bg-white px-3 py-2 text-sm font-medium text-ink'
const action = 'inline-flex min-h-11 items-center justify-center rounded-lg border border-ink bg-brand-bright px-4 py-2 text-sm font-bold text-ink hover:bg-brand-soft disabled:opacity-60'

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return <label className="grid min-w-0 content-start gap-1.5 text-sm font-semibold">{label}{!required && <span className="sr-only"> (optional)</span>}{children}</label>
}

function ImageInput({ label, name, required }: { label: string; name: string; required?: boolean }) {
  const [message, setMessage] = useState('')
  return <div className="min-w-0">
    <Field label={label} required={required}>
      <input name={name} type="file" required={required} accept=".jpg,.jpeg,.png,image/jpeg,image/png" className={`${inputStyle} file:mr-2 file:rounded file:bg-brand-wash file:px-2 file:py-1 file:font-semibold`}
        onChange={event => {
          const file = event.currentTarget.files?.[0]
          const error = !file ? '' : !/\.(jpe?g|png)$/i.test(file.name) || (file.type && !['image/jpeg', 'image/png'].includes(file.type))
            ? 'Choose a JPG, JPEG, or PNG image.' : file.size > 20_000_000 ? 'Choose an image no larger than 20 MB.' : ''
          event.currentTarget.setCustomValidity(error)
          setMessage(error)
        }} />
    </Field>
    <p className="mt-1.5 text-sm text-copy">JPG, JPEG, or PNG · 20 MB maximum</p>
    {message && <p role="alert" className="mt-1 text-sm font-bold text-red-800">{message}</p>}
  </div>
}

export function DoodleSubmission({ open, competitionMonth, theme }: { open: boolean; competitionMonth: string; theme: string }) {
  const [assignedMonth, setAssignedMonth] = useState(competitionMonth)
  const [assignedTheme, setAssignedTheme] = useState(theme)
  const [participantName, setParticipantName] = useState('')
  const [email, setEmail] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [needBirth, setNeedBirth] = useState(false)
  const [emailCode, setEmailCode] = useState('')
  const [codeNote, setCodeNote] = useState('')
  const [sending, setSending] = useState(false)
  const [matched, setMatched] = useState(false)
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([])
  const [words, setWords] = useState(0)
  const [attempted, setAttempted] = useState(false)
  const [checking, setChecking] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [saved, setSaved] = useState(false)
  const [feedback, setFeedback] = useState('')
  const firstMaterial = useRef<HTMLInputElement>(null)
  const today = new Date()
  const dateMax = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  async function sendCode() {
    setCodeNote('')
    setFeedback('')
    setSending(true)
    try {
      await postJson('/api/doodle-email-code', { email })
      setCodeNote('A 6-digit code was sent to that email.')
    } catch (error) {
      setCodeNote(error instanceof Error ? error.message : 'The code could not be sent.')
    } finally {
      setSending(false)
    }
  }

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFeedback('')
    setChecking(true)
    try {
      const result = await postJson('/api/doodle-submission-lookup', { participantName, email, emailCode, dateOfBirth })
      setMatched(true)
      setNeedBirth(false)
      if (result.competitionMonth) setAssignedMonth(result.competitionMonth)
      if (result.theme) setAssignedTheme(result.theme)
      setFeedback(`Registration found for ${result.participantName}.`)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not find that registration'
      setMatched(false)
      if (message.includes('date of birth')) setNeedBirth(true)
      setFeedback(message)
    } finally {
      setChecking(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setAttempted(true)
    setFeedback('')
    if (!selectedMaterials.length) {
      firstMaterial.current?.focus()
      return
    }
    if (!form.reportValidity()) return
    const data = new FormData(form)
    data.set('participantName', participantName)
    data.set('email', email)
    data.set('emailCode', emailCode)
    if (dateOfBirth) data.set('dateOfBirth', dateOfBirth)
    data.set('materials', selectedMaterials.join(','))
    setSubmitting(true)
    try {
      await postForm('/api/doodle-submissions', data)
      setSaved(true)
      setFeedback('Artwork submitted.')
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Could not submit the artwork')
    } finally {
      setSubmitting(false)
    }
  }

  return <div className="bg-brand-wash px-5 pt-2 pb-8 sm:px-9">
    <p className="text-sm font-bold tracking-[.12em] text-brand uppercase">Submission portal</p>
    <h2 id="submission-title" className="mt-3 font-display text-[clamp(1.7rem,2.4vw,2.35rem)] leading-tight font-extrabold tracking-[-.04em]">Submit artwork</h2>
    <p className="mt-4 max-w-2xl text-base leading-relaxed text-copy">This portal accepts {competitionMonth} artwork only, from the 1st to the 20th. Artwork for another month is submitted during that month. Enter the participant name as registered and the registered email, then the code sent to that email. A code from registration still works if it has not expired.</p>
    {!open && <p role="status" className="mt-4 text-sm font-bold">The submission portal is closed. It opens again on the 1st of the next month.</p>}

    <form className="mt-6 grid max-w-3xl gap-4 sm:grid-cols-2" onSubmit={lookup}>
      <Field label="Participant name (as registered) *" required><input className={inputStyle} required disabled={!open || matched} value={participantName} onChange={event => setParticipantName(event.currentTarget.value)} /></Field>
      <Field label="Registered email *" required><input className={inputStyle} type="email" required disabled={!open || matched} value={email} onChange={event => setEmail(event.currentTarget.value)} /></Field>
      <Field label="Email code *" required><input className={inputStyle} inputMode="numeric" maxLength={6} pattern="[0-9]{6}" required disabled={!open || saved} value={emailCode} onChange={event => setEmailCode(event.currentTarget.value)} /></Field>
      {needBirth && <Field label="Participant date of birth *" required><input className={inputStyle} type="date" required disabled={!open || matched} value={dateOfBirth} onChange={event => setDateOfBirth(event.currentTarget.value)} /></Field>}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="button" className={action} disabled={!open || sending || saved || !email} onClick={sendCode}>{sending ? 'Sending…' : 'Send code'}</button>
        <button type="submit" className={action} disabled={!open || checking || matched}>{checking ? 'Checking…' : 'Continue'}</button>
      </div>
      {matched && !saved && <p className="text-sm text-copy sm:col-span-2">If the code expires before you submit, request a new code and enter it here.</p>}
      {codeNote && <p className="text-sm font-bold sm:col-span-2" role="status">{codeNote}</p>}
    </form>

    {matched && <form className="mt-6 space-y-5" onSubmit={submit}>
      {feedback && !saved && <p role="status" className="rounded-lg border border-ink/30 bg-paper p-3 text-sm font-bold">{feedback}</p>}
      <fieldset className="min-w-0 rounded-xl border border-ink/30 bg-paper p-4 sm:p-6">
        <legend className="px-2 text-lg font-bold">Artwork information</legend>
        <p className="mb-4 text-sm leading-relaxed text-copy">Parents may help with the written fields. The child must create the artwork independently.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Competition month (assigned)" required><input className={inputStyle} readOnly value={assignedMonth} /></Field>
          <Field label="Competition theme (assigned)" required><textarea className={`${inputStyle} resize-none`} rows={2} readOnly value={assignedTheme} /></Field>
          <Field label="Artwork title *" required><input className={inputStyle} name="artworkTitle" required /></Field>
          <Field label="Paper size *" required><select name="paperSize" className={inputStyle} defaultValue="" required><option value="">Select an option</option><option>A4</option><option>A3</option><option>Other</option></select></Field>
          <div className="sm:col-span-2">
            <Field label="Inspiration behind the artwork"><textarea name="inspiration" className={inputStyle} rows={3} onChange={event => {
              const count = event.currentTarget.value.trim().split(/\s+/).filter(Boolean).length
              setWords(count)
              event.currentTarget.setCustomValidity(count > 150 ? 'Use no more than 150 words.' : '')
            }} /></Field>
            <p className={`mt-1 text-sm ${words > 150 ? 'font-bold text-red-800' : 'text-copy'}`}>{words} / 150 words</p>
          </div>
          <div className="sm:col-span-2"><Field label="Story behind the artwork"><textarea name="story" className={inputStyle} rows={3} /></Field></div>
          <Field label="Artwork completion date"><input name="completedOn" className={inputStyle} type="date" max={dateMax} /></Field>
          <fieldset className="min-w-0 sm:col-span-2">
            <legend className="text-sm font-bold">Art materials used * <span className="font-medium">(choose at least one)</span></legend>
            <div className="mt-2 flex flex-wrap gap-2">{DOODLE_MATERIALS.map((material, index) => <label className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-500 bg-white px-2 text-sm font-semibold" key={material}><input type="checkbox" className="size-4 accent-brand" ref={index === 0 ? firstMaterial : undefined} checked={selectedMaterials.includes(material)} onChange={event => setSelectedMaterials(previous => event.target.checked ? [...previous, material] : previous.filter(item => item !== material))} />{material}</label>)}</div>
            {attempted && !selectedMaterials.length && <p role="alert" className="mt-2 text-sm font-bold text-red-800">Choose at least one art material.</p>}
          </fieldset>
        </div>
      </fieldset>

      <fieldset className="min-w-0 rounded-xl border border-ink/30 bg-paper p-4 sm:p-6">
        <legend className="px-2 text-lg font-bold">Artwork files</legend>
        <p className="mb-4 text-sm leading-relaxed text-copy">Use a clear, well-lit photo or scan of the drawing. Keep the original until results are announced.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageInput label="Artwork image *" name="artwork" required />
          <ImageInput label="Work-in-progress photograph" name="progress" />
        </div>
      </fieldset>

      {saved && feedback && <p role="status" className="rounded-lg border border-ink/30 bg-paper p-3 text-sm font-bold">{feedback}</p>}
      <button type="submit" className={action} disabled={!open || submitting || saved}>{submitting ? 'Submitting…' : 'Submit artwork'}</button>
    </form>}
    {!matched && feedback && <p role="status" className="mt-4 max-w-3xl rounded-lg border border-ink/30 bg-paper p-3 text-sm font-bold">{feedback}</p>}
  </div>
}
