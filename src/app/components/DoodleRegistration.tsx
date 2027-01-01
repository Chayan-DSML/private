import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createCheckoutSession } from '../../../shared/checkoutSession.js'
import { doodleAge, doodleFee } from '../../../shared/doodleCompetition.js'
import { postJson } from '../api'

const inputStyle = 'min-h-11 w-full min-w-0 rounded-lg border border-slate-500 bg-white px-3 py-2 text-sm font-medium text-ink disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500'
const action = 'inline-flex min-h-11 items-center justify-center rounded-lg border border-ink bg-brand-bright px-4 py-2 text-sm font-bold text-ink hover:bg-brand-soft disabled:opacity-60'
const countries = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ')
const labels = new Intl.DisplayNames(['en'], { type: 'region' })
const regions = countries.map(code => [code, labels.of(code) ?? code]).sort((a, b) => a[1].localeCompare(b[1]))
const provinces: Record<string, string[]> = {
  IN: 'Andaman and Nicobar Islands|Andhra Pradesh|Arunachal Pradesh|Assam|Bihar|Chandigarh|Chhattisgarh|Dadra and Nagar Haveli and Daman and Diu|Delhi|Goa|Gujarat|Haryana|Himachal Pradesh|Jammu and Kashmir|Jharkhand|Karnataka|Kerala|Ladakh|Lakshadweep|Madhya Pradesh|Maharashtra|Manipur|Meghalaya|Mizoram|Nagaland|Odisha|Puducherry|Punjab|Rajasthan|Sikkim|Tamil Nadu|Telangana|Tripura|Uttar Pradesh|Uttarakhand|West Bengal'.split('|'),
  US: 'Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming'.split('|'),
  GB: ['England', 'Northern Ireland', 'Scotland', 'Wales'],
  CA: 'Alberta|British Columbia|Manitoba|New Brunswick|Newfoundland and Labrador|Northwest Territories|Nova Scotia|Nunavut|Ontario|Prince Edward Island|Quebec|Saskatchewan|Yukon'.split('|'),
  AU: 'Australian Capital Territory|New South Wales|Northern Territory|Queensland|South Australia|Tasmania|Victoria|Western Australia'.split('|'),
}

type PaidFee = { feeId: string; orderId: string; paymentId: string; signature: string }

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return <label className="grid min-w-0 content-start gap-1.5 text-sm font-semibold">{label}{!required && <span className="sr-only"> (optional)</span>}{children}</label>
}

function Input({ label, name, required, type = 'text', placeholder, disabled }: { label: string; name: string; required?: boolean; type?: string; placeholder?: string; disabled?: boolean }) {
  return <Field label={label} required={required}><input className={inputStyle} name={name} type={type} required={required} placeholder={placeholder} disabled={disabled} /></Field>
}

function Select({ label, name, options, required, disabled }: { label: string; name: string; options: string[]; required?: boolean; disabled?: boolean }) {
  return <Field label={label} required={required}><select name={name} className={inputStyle} defaultValue="" required={required} disabled={disabled}><option value="">Select an option</option>{options.map(option => <option key={option}>{option}</option>)}</select></Field>
}

function Section({ letter, title, caption, children }: { letter: string; title: string; caption?: string; children: ReactNode }) {
  return <fieldset className="min-w-0 rounded-xl border border-ink/30 bg-paper p-4 sm:p-6">
    <legend className="px-2 text-lg font-bold"><span className="mr-2 inline-grid size-8 place-items-center rounded-md border border-ink bg-brand-wash text-sm text-brand">{letter}</span>{title}</legend>
    {caption && <p className="mb-4 text-sm leading-relaxed text-copy">{caption}</p>}
    <div className="grid gap-4 sm:grid-cols-2">{children}</div>
  </fieldset>
}

function loadRazorpay() {
  if (typeof window === 'undefined') return Promise.resolve(false)
  if (window.Razorpay) return Promise.resolve(true)
  return new Promise<boolean>((resolve) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

function deviceLocation() {
  return new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Location access is required, and this browser cannot share it.'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
      () => reject(new Error('Location access is required. Allow location to continue.')),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60_000 },
    )
  })
}

function payFee(order: { keyId: string; amountMinor: number; currency: string; orderId: string; feeId: string; label: string }, name: string, email: string, onLatePayment: (fee: PaidFee) => void) {
  return new Promise<PaidFee | null>((resolve, reject) => {
    if (!window.Razorpay) {
      reject(new Error('Could not open the payment window'))
      return
    }
    const session = createCheckoutSession()
    const checkout = new window.Razorpay({
      key: order.keyId,
      amount: order.amountMinor,
      currency: order.currency,
      name: 'TourBhook',
      description: `doodleBhook registration fee ${order.label}`,
      order_id: order.orderId,
      prefill: { name, email },
      handler: (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        const result = session.paymentSucceeded()
        if (result === 'ignored') return
        const paid = {
          feeId: order.feeId,
          orderId: response.razorpay_order_id,
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
        }
        if (result === 'late') onLatePayment(paid)
        else resolve(paid)
      },
      modal: {
        ondismiss: () => {
          const outcome = session.dismissed()
          if (outcome === 'failed') {
            reject(new Error('Payment did not go through. You can try again.'))
            return
          }
          if (outcome === 'cancelled') resolve(null)
        },
      },
    })
    checkout.on('payment.failed', () => { session.paymentFailed() })
    checkout.open()
  })
}

const pendingKey = 'doodle-pending-registration'

type PendingRegistration = { fee: PaidFee; payload: Record<string, unknown> }

function readPending(): PendingRegistration | null {
  try {
    const raw = sessionStorage.getItem(pendingKey)
    return raw ? JSON.parse(raw) as PendingRegistration : null
  } catch {
    return null
  }
}

export function DoodleRegistration({ onCheckout, onRegistered }: { onCheckout?: (active: boolean) => void; onRegistered?: () => void }) {
  const [dob, setDob] = useState('')
  const [nationality, setNationality] = useState('')
  const [feeClass, setFeeClass] = useState('')
  const [residence, setResidence] = useState('')
  const [state, setState] = useState('')
  const [email, setEmail] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  const [codeNote, setCodeNote] = useState('')
  const [sending, setSending] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [saved, setSaved] = useState(false)
  const [open, setOpen] = useState(true)
  const [paidFee, setPaidFee] = useState<PaidFee | null>(null)
  const confirmation = useRef<HTMLParagraphElement>(null)
  const emailInput = useRef<HTMLInputElement>(null)
  const pendingPayload = useRef<Record<string, unknown> | null>(readPending()?.payload ?? null)
  useEffect(() => {
    if (saved) confirmation.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [saved])
  useEffect(() => {
    const pending = readPending()
    if (!pending) return
    setPaidFee(pending.fee)
    setFeedback('The fee is paid. Finishing the registration.')
    postJson('/api/doodle-registrations', {
      ...pending.payload,
      feeId: pending.fee.feeId,
      razorpayOrderId: pending.fee.orderId,
      razorpayPaymentId: pending.fee.paymentId,
      razorpaySignature: pending.fee.signature,
    }).then(() => {
      sessionStorage.removeItem(pendingKey)
      pendingPayload.current = null
      setPaidFee(null)
      setSaved(true)
      onRegistered?.()
      setFeedback('Registration received. The fee is paid. Submit the artwork from the submission portal between the 1st and the 20th.')
    }).catch(error => {
      const message = error instanceof Error ? error.message : 'Could not finish the registration'
      if (message.includes('was refunded')) {
        sessionStorage.removeItem(pendingKey)
        pendingPayload.current = null
        setPaidFee(null)
      }
      setFeedback(message)
    })
  }, [])
  useEffect(() => {
    fetch('/api/doodle-window').then(response => response.json()).then(body => {
      if (typeof body?.registrationOpen === 'boolean') setOpen(body.registrationOpen)
    }).catch(() => {})
  }, [])
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  const age = doodleAge(dob)
  const eligible = age !== null && age >= 5 && age <= 12
  const category = age === null ? 'Calculated from date of birth' : age >= 5 && age <= 8 ? 'Junior Artists (5–8)' : age >= 9 && age <= 12 ? 'Young Artists (9–12)' : 'Not eligible'
  const fee = doodleFee(nationality, feeClass)?.label ?? 'Select nationality or fee category'

  async function sendCode() {
    const address = emailInput.current?.value.trim() || email
    setCodeNote('')
    setSending(true)
    try {
      await postJson('/api/doodle-email-code', { email: address })
      setCodeSent(true)
      setCodeNote('A 6-digit code was sent to that email.')
    } catch (error) {
      setCodeNote(error instanceof Error ? error.message : 'The code could not be sent.')
    } finally {
      setSending(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setFeedback('')
    if (submitting || saved) return
    if (!eligible) {
      setFeedback('The participant must be 5–12 years old.')
      return
    }
    if (!form.reportValidity()) return
    const data = new FormData(form)
    const participantName = String(data.get('participantName') || '')
    const guardianName = String(data.get('guardianName') || '')
    const address = String(data.get('email') || '').trim()
    const emailCode = String(data.get('emailCode') || '').trim()
    setSubmitting(true)
    try {
      const place = await deviceLocation()
      const pending = readPending()
      const payload = pendingPayload.current ?? pending?.payload ?? {
        participantName,
        dateOfBirth: dob,
        nationality,
        feeCategory: feeClass,
        gender: String(data.get('gender') || ''),
        residenceCountry: residence,
        residenceRegion: state,
        otherRegion: String(data.get('otherRegion') || ''),
        city: String(data.get('city') || ''),
        postalCode: String(data.get('postalCode') || ''),
        schoolName: String(data.get('schoolName') || ''),
        grade: String(data.get('grade') || ''),
        schoolCity: String(data.get('schoolCity') || ''),
        schoolBoard: String(data.get('schoolBoard') || ''),
        artAcademy: String(data.get('artAcademy') || ''),
        artTeacher: String(data.get('artTeacher') || ''),
        participation: String(data.get('participation') || ''),
        guardianName,
        relationship: String(data.get('relationship') || ''),
        email: address,
        mobile: String(data.get('mobile') || ''),
        whatsapp: String(data.get('whatsapp') || ''),
        language: String(data.get('language') || ''),
        guardianConfirm: data.get('guardianConfirm') ? 'yes' : '',
        latitude: place.latitude,
        longitude: place.longitude,
      }
      let feePaid = paidFee ?? readPending()?.fee ?? null
      if (!feePaid) {
        const order = await postJson('/api/doodle-orders', {
          email: address,
          emailCode,
          participantName,
          dateOfBirth: dob,
          nationality,
          feeCategory: feeClass,
          latitude: place.latitude,
          longitude: place.longitude,
        })
        const ready = await loadRazorpay()
        if (!ready) throw new Error('Could not open the payment window')
        const captured = { current: null as PaidFee | null }
        let checkoutClosed = false
        onCheckout?.(true)
        try {
          pendingPayload.current = payload
          feePaid = await payFee(order, guardianName, address, (paid) => {
            captured.current = paid
            pendingPayload.current = payload
            setPaidFee(paid)
            sessionStorage.setItem(pendingKey, JSON.stringify({ fee: paid, payload }))
            if (checkoutClosed) setFeedback('The fee is paid. Submit the registration to finish.')
          })
        } finally {
          onCheckout?.(false)
        }
        checkoutClosed = true
        feePaid = feePaid || captured.current
        if (!feePaid) {
          const pending = readPending()
          pendingPayload.current = pending?.payload ?? null
          if (pending?.fee) setPaidFee(pending.fee)
          setFeedback(pending ? 'The fee is paid. Submit the registration to finish.' : 'The registration fee is required.')
          return
        }
        pendingPayload.current = payload
        sessionStorage.setItem(pendingKey, JSON.stringify({ fee: feePaid, payload }))
        setPaidFee(feePaid)
      }
      await postJson('/api/doodle-registrations', {
        ...payload,
        feeId: feePaid.feeId,
        razorpayOrderId: feePaid.orderId,
        razorpayPaymentId: feePaid.paymentId,
        razorpaySignature: feePaid.signature,
      })
      sessionStorage.removeItem(pendingKey)
      pendingPayload.current = null
      setPaidFee(null)
      setSaved(true)
      onRegistered?.()
      setFeedback('Registration received. The fee is paid. Submit the artwork from the submission portal between the 1st and the 20th.')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not send the registration'
      if (message.includes('was refunded')) {
        sessionStorage.removeItem(pendingKey)
        pendingPayload.current = null
        setPaidFee(null)
      } else {
        pendingPayload.current = readPending()?.payload ?? null
      }
      setFeedback(message)
    } finally {
      setSubmitting(false)
    }
  }

  return <div className="bg-brand-wash pt-2 pb-8">
    <div className="mx-auto grid max-w-[1376px] gap-8 px-5 sm:px-9 lg:grid-cols-[minmax(240px,.65fr)_minmax(0,1.6fr)] lg:gap-12 lg:px-14">
      <div className="min-w-0 self-start lg:sticky lg:top-20">
        <p className="text-sm font-bold tracking-[.12em] text-brand uppercase">Parent / guardian registration</p>
        <h2 id="registration-title" className="mt-3 font-display text-[clamp(1.7rem,2.4vw,2.35rem)] leading-tight font-extrabold tracking-[-.04em]">Registration form</h2>
        <p className="mt-4 text-base leading-relaxed text-copy">One hand-drawn artwork per child each month. A parent or legal guardian must complete registration and payment here, from the 1st to the 20th. Artwork is submitted separately in that same window.</p>
        {!open && <p role="status" className="mt-4 text-sm font-bold">doodleBhook registration and payment are open from the 1st to the 20th of each month.</p>}
      </div>
      <form className="min-w-0 space-y-5" autoComplete="off" onSubmit={submit}>
        <p className="text-sm font-semibold">Fields marked * are required.</p>
        <Section letter="A" title="Participant information">
          <Input label="Participant’s full name *" name="participantName" required disabled={!eligible} />
          <Field label="Date of birth *" required><input className={inputStyle} name="dateOfBirth" type="date" required max={today} value={dob} onChange={event => {
            const next = event.currentTarget.value
            const years = doodleAge(next)
            event.currentTarget.setCustomValidity(years !== null && (years < 5 || years > 12) ? 'The participant must be 5–12 years old.' : '')
            setDob(next)
          }} /></Field>
          <Field label="Age" required><input className={inputStyle} readOnly value={age === null ? '' : String(age)} placeholder="Calculated automatically" /></Field>
          <Field label="Age category" required><input className={inputStyle} readOnly value={category} /></Field>
          {!eligible && <p role="status" className="text-sm font-bold sm:col-span-2">{age === null ? 'Enter the date of birth. The rest of the form opens when the participant is 5–12 years old.' : 'This participant is not eligible. The rest of the form stays closed until the age is 5–12.'}</p>}
          <Select label="Gender" name="gender" disabled={!eligible} options={['Girl', 'Boy', 'Another identity', 'Prefer not to say']} />
          <Field label="Nationality"><select name="nationality" className={inputStyle} disabled={!eligible} value={nationality} onChange={e => setNationality(e.target.value)}><option value="">Select nationality (optional)</option>{regions.map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></Field>
          <Field label="Country of residence *" required><select name="residenceCountry" className={inputStyle} required disabled={!eligible} value={residence} onChange={e => { setResidence(e.target.value); setState('') }}><option value="">Select country</option>{regions.map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></Field>
          <Field label="State / Province *" required><select name="residenceRegion" className={inputStyle} required disabled={!eligible || !residence} value={state} onChange={e => setState(e.target.value)}><option value="">{residence ? 'Select a region' : 'Choose a country first'}</option>{(provinces[residence] ?? []).map(item => <option key={item}>{item}</option>)}<option value="other">Other / not listed</option><option value="none">Not applicable</option></select></Field>
          {state === 'other' && <Input label="Enter state / province *" name="otherRegion" required disabled={!eligible} />}
          <Input label="City / Town *" name="city" required disabled={!eligible} />
          <Input label="PIN / Postal code" name="postalCode" disabled={!eligible} />
        </Section>

        <Section letter="B" title="Educational information">
          <Input label="School name" name="schoolName" disabled={!eligible} />
          <Select label="Class / Grade" name="grade" disabled={!eligible} options={['Kindergarten', ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`), 'Other']} />
          <Input label="School city" name="schoolCity" disabled={!eligible} />
          <Select label="School board" name="schoolBoard" disabled={!eligible} options={['CBSE', 'CISCE (ICSE)', 'State board', 'IB', 'Cambridge', 'Other']} />
          <Input label="Art academy / Drawing school" name="artAcademy" disabled={!eligible} />
          <Input label="Art teacher’s name" name="artTeacher" disabled={!eligible} />
          <Select label="Participation through *" name="participation" required disabled={!eligible} options={['School', 'Art academy', 'Independent']} />
        </Section>

        <Section letter="C" title="Parent / guardian information">
          <Input label="Parent / guardian’s full name *" name="guardianName" required disabled={!eligible} />
          <Select label="Relationship with participant *" name="relationship" required disabled={!eligible} options={['Parent', 'Legal guardian']} />
          <Field label="Email address *" required><input ref={emailInput} className={inputStyle} name="email" type="email" required disabled={!eligible} value={email} onChange={event => { setEmail(event.currentTarget.value); setCodeSent(false) }} /></Field>
          <Field label="Mobile number with country code *" required><input name="mobile" className={inputStyle} type="tel" required disabled={!eligible} pattern="[+][0-9]{1,3} [0-9]{5,14}" placeholder="+91 0000000000" title="Use +country code, a space, then the number without spaces." /></Field>
          <Input label="WhatsApp number (include country code)" name="whatsapp" type="tel" disabled={!eligible} />
          <Select label="Preferred communication language" name="language" disabled={!eligible} options={['English', 'Hindi', 'Bengali', 'French', 'Gujarati', 'Kannada', 'Malayalam', 'Marathi', 'Punjabi', 'Spanish', 'Tamil', 'Telugu', 'Urdu', 'Other']} />
          <div className="grid gap-3 rounded-lg border border-ink/30 bg-brand-wash p-3 sm:col-span-2 sm:grid-cols-2">
            <div>
              <p className="text-sm font-bold">Email verification</p>
              <p className="mt-1 text-sm leading-relaxed">We email a 6-digit code to the parent or guardian. Enter it before payment.</p>
              <button type="button" className={`${action} mt-2`} disabled={sending || !open || !eligible} onClick={sendCode}>{sending ? 'Sending…' : codeSent ? 'Send code again' : 'Send code'}</button>
              {codeNote && <p className="mt-2 text-sm font-bold" role="status">{codeNote}</p>}
            </div>
            <Field label="Email code *" required><input name="emailCode" className={inputStyle} inputMode="numeric" maxLength={6} pattern="[0-9]{6}" title="Enter the 6-digit code sent to the email address." required disabled={!eligible} /></Field>
          </div>
        </Section>

        <Section letter="D" title="Entry and fee review" caption="Only one registration per participant per competition period. The fee is charged when you register. Artwork is sent later from the submission portal.">
          {!nationality && <Field label="Fee category *" required><select name="feeCategory" className={inputStyle} value={feeClass} required disabled={!eligible} onChange={e => setFeeClass(e.target.value)}><option value="">Choose fee category</option><option value="indian">Indian national</option><option value="foreign">Foreign national</option></select></Field>}
          <div className="self-end rounded-lg border border-ink/30 bg-brand-soft px-3 py-2 text-sm"><span className="block font-semibold">Registration fee</span><strong aria-live="polite">{fee}</strong></div>
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold sm:col-span-2"><input name="guardianConfirm" type="checkbox" required disabled={!eligible} className="size-4 shrink-0 accent-brand" />I’m the parent or legal guardian, and this is the participant’s only registration for this period. *</label>
          <div className="sm:col-span-2"><button type="submit" className={action} disabled={submitting || !open || saved || !eligible}>{submitting ? 'Registering…' : 'Pay and register'}</button></div>
          {feedback && <p ref={confirmation} role="status" className="rounded-lg border border-ink/30 bg-brand-wash p-3 text-sm font-bold sm:col-span-2">{feedback}</p>}
        </Section>
      </form>
    </div>
  </div>
}
