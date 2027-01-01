import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createCheckoutSession } from '../../../shared/checkoutSession.js'
import { DOODLE_MATERIALS, doodleFee } from '../../../shared/doodleCompetition.js'
import { postForm, postJson } from '../api'

const inputStyle = 'min-h-11 w-full min-w-0 rounded-lg border border-slate-500 bg-white px-3 py-2 text-sm font-medium text-ink'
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

function Input({ label, name, required, type = 'text', placeholder }: { label: string; name: string; required?: boolean; type?: string; placeholder?: string }) {
  return <Field label={label} required={required}><input className={inputStyle} name={name} type={type} required={required} placeholder={placeholder} /></Field>
}

function Select({ label, name, options, required }: { label: string; name: string; options: string[]; required?: boolean }) {
  return <Field label={label} required={required}><select name={name} className={inputStyle} defaultValue="" required={required}><option value="">Select an option</option>{options.map(option => <option key={option}>{option}</option>)}</select></Field>
}

function Section({ letter, title, caption, children }: { letter: string; title: string; caption?: string; children: ReactNode }) {
  return <fieldset className="min-w-0 rounded-xl border border-ink/30 bg-paper p-4 sm:p-6">
    <legend className="px-2 text-lg font-bold"><span className="mr-2 inline-grid size-8 place-items-center rounded-md border border-ink bg-brand-wash text-sm text-brand">{letter}</span>{title}</legend>
    {caption && <p className="mb-4 text-sm leading-relaxed text-copy">{caption}</p>}
    <div className="grid gap-4 sm:grid-cols-2">{children}</div>
  </fieldset>
}

function ageFor(birth: string, today: Date) {
  if (!birth) return null
  const [year, month, day] = birth.split('-').map(Number)
  const beforeBirthday = today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)
  return today.getFullYear() - year - Number(beforeBirthday)
}

function ImageInput({ label, name, required }: { label: string; name: string; required?: boolean }) {
  const [message, setMessage] = useState('')
  return <div className="min-w-0">
    <Field label={label} required={required}>
      <input name={name} type="file" required={required} accept=".jpg,.jpeg,.png,image/jpeg,image/png" aria-describedby={required ? 'artwork-file-hint' : 'progress-file-hint'} className={`${inputStyle} file:mr-2 file:rounded file:bg-brand-wash file:px-2 file:py-1 file:font-semibold`}
        onChange={event => {
          const file = event.currentTarget.files?.[0]
          const error = !file ? '' : !/\.(jpe?g|png)$/i.test(file.name) || (file.type && !['image/jpeg', 'image/png'].includes(file.type))
            ? 'Choose a JPG, JPEG, or PNG image.' : file.size > 20_000_000 ? 'Choose an image no larger than 20 MB.' : ''
          event.currentTarget.setCustomValidity(error)
          setMessage(error)
        }} />
    </Field>
    <p id={required ? 'artwork-file-hint' : 'progress-file-hint'} className="mt-1.5 text-sm text-copy">JPG, JPEG, or PNG · 20 MB maximum</p>
    {message && <p role="alert" className="mt-1 text-sm font-bold text-red-800">{message}</p>}
  </div>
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

export function DoodleRegistration({ competitionMonth, theme }: { competitionMonth: string; theme: string }) {
  const [dob, setDob] = useState('')
  const [nationality, setNationality] = useState('')
  const [feeClass, setFeeClass] = useState('')
  const [residence, setResidence] = useState('')
  const [state, setState] = useState('')
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([])
  const [words, setWords] = useState(0)
  const [email, setEmail] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  const [codeNote, setCodeNote] = useState('')
  const [sending, setSending] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [saved, setSaved] = useState(false)
  const [open, setOpen] = useState(true)
  const [paidFee, setPaidFee] = useState<PaidFee | null>(null)
  const [attempted, setAttempted] = useState(false)
  const firstMaterial = useRef<HTMLInputElement>(null)
  const confirmation = useRef<HTMLParagraphElement>(null)
  const emailInput = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (saved) confirmation.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [saved])
  useEffect(() => {
    fetch('/api/doodle-window').then(response => response.json()).then(body => {
      if (typeof body?.open === 'boolean') setOpen(body.open)
    }).catch(() => {})
  }, [])
  const today = new Date()
  const dateMax = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const age = ageFor(dob, today)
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
    setAttempted(true)
    setFeedback('')
    if (!selectedMaterials.length) {
      firstMaterial.current?.focus()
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
      let feePaid = paidFee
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
        setSubmitting(false)
        const captured = { current: null as PaidFee | null }
        let checkoutClosed = false
        feePaid = await payFee(order, guardianName, address, (paid) => {
          captured.current = paid
          setPaidFee(paid)
          if (checkoutClosed) setFeedback('The fee is paid. Submit the registration to finish.')
        })
        checkoutClosed = true
        feePaid = feePaid || captured.current
        if (!feePaid) {
          setFeedback('The registration fee is required.')
          return
        }
        setPaidFee(feePaid)
        setSubmitting(true)
      }
      data.set('materials', selectedMaterials.join(','))
      data.set('nationality', nationality)
      data.set('feeCategory', feeClass)
      data.set('dateOfBirth', dob)
      data.set('residenceCountry', residence)
      data.set('residenceRegion', state)
      data.set('guardianConfirm', data.get('guardianConfirm') ? 'yes' : '')
      data.set('latitude', String(place.latitude))
      data.set('longitude', String(place.longitude))
      data.set('feeId', feePaid.feeId)
      data.set('razorpayOrderId', feePaid.orderId)
      data.set('razorpayPaymentId', feePaid.paymentId)
      data.set('razorpaySignature', feePaid.signature)
      await postForm('/api/doodle-registrations', data)
      setPaidFee(null)
      setSaved(true)
      setFeedback('Registration received. The fee is paid.')
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Could not send the registration')
    } finally {
      setSubmitting(false)
    }
  }

  return <div className="bg-brand-wash pt-2 pb-8">
    <div className="mx-auto grid max-w-[1376px] gap-8 px-5 sm:px-9 lg:grid-cols-[minmax(240px,.65fr)_minmax(0,1.6fr)] lg:gap-12 lg:px-14">
      <div className="min-w-0 self-start lg:sticky lg:top-20">
        <p className="text-sm font-bold tracking-[.12em] text-brand uppercase">Parent / guardian registration</p>
        <h2 id="registration-title" className="mt-3 font-display text-[clamp(1.7rem,2.4vw,2.35rem)] leading-tight font-extrabold tracking-[-.04em]">Registration form</h2>
        <p className="mt-4 text-base leading-relaxed text-copy">One hand-drawn artwork per child each month. A parent or legal guardian must complete registration and payment.</p>
        {!open && <p role="status" className="mt-4 text-sm font-bold">Entries for this month are open from the 1st to the 20th.</p>}
      </div>
      <form className="min-w-0 space-y-5" autoComplete="off" onSubmit={submit}>
        <p className="text-sm font-semibold">Fields marked * are required.</p>
        <Section letter="A" title="Participant information">
          <Input label="Participant’s full name *" name="participantName" required />
          <Field label="Date of birth *" required><input className={inputStyle} name="dateOfBirth" type="date" required max={dateMax} value={dob} onChange={event => {
            const next = event.currentTarget.value
            const years = ageFor(next, today)
            event.currentTarget.setCustomValidity(years !== null && (years < 5 || years > 12) ? 'The participant must be 5–12 years old.' : '')
            setDob(next)
          }} /></Field>
          <Field label="Age" required><input className={inputStyle} readOnly value={age === null ? '' : String(age)} placeholder="Calculated automatically" /></Field>
          <Field label="Age category" required><input className={inputStyle} readOnly value={category} /></Field>
          <Select label="Gender" name="gender" options={['Girl', 'Boy', 'Another identity', 'Prefer not to say']} />
          <Field label="Nationality"><select name="nationality" className={inputStyle} value={nationality} onChange={e => setNationality(e.target.value)}><option value="">Select nationality (optional)</option>{regions.map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></Field>
          <Field label="Country of residence *" required><select name="residenceCountry" className={inputStyle} required value={residence} onChange={e => { setResidence(e.target.value); setState('') }}><option value="">Select country</option>{regions.map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></Field>
          <Field label="State / Province *" required><select name="residenceRegion" className={inputStyle} required disabled={!residence} value={state} onChange={e => setState(e.target.value)}><option value="">{residence ? 'Select a region' : 'Choose a country first'}</option>{(provinces[residence] ?? []).map(item => <option key={item}>{item}</option>)}<option value="other">Other / not listed</option><option value="none">Not applicable</option></select></Field>
          {state === 'other' && <Input label="Enter state / province *" name="otherRegion" required />}
          <Input label="City / Town *" name="city" required />
          <Input label="PIN / Postal code" name="postalCode" />
        </Section>

        <Section letter="B" title="Educational information">
          <Input label="School name" name="schoolName" />
          <Select label="Class / Grade" name="grade" options={['Kindergarten', ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`), 'Other']} />
          <Input label="School city" name="schoolCity" />
          <Select label="School board" name="schoolBoard" options={['CBSE', 'CISCE (ICSE)', 'State board', 'IB', 'Cambridge', 'Other']} />
          <Input label="Art academy / Drawing school" name="artAcademy" />
          <Input label="Art teacher’s name" name="artTeacher" />
          <Select label="Participation through *" name="participation" required options={['School', 'Art academy', 'Independent']} />
        </Section>

        <Section letter="C" title="Parent / guardian information">
          <Input label="Parent / guardian’s full name *" name="guardianName" required />
          <Select label="Relationship with participant *" name="relationship" required options={['Parent', 'Legal guardian']} />
          <Field label="Email address *" required><input ref={emailInput} className={inputStyle} name="email" type="email" required value={email} onChange={event => { setEmail(event.currentTarget.value); setCodeSent(false) }} /></Field>
          <Field label="Mobile number with country code *" required><input name="mobile" className={inputStyle} type="tel" required pattern="[+][0-9]{1,3} [0-9]{5,14}" placeholder="+91 0000000000" title="Use +country code, a space, then the number without spaces." /></Field>
          <Input label="WhatsApp number (include country code)" name="whatsapp" type="tel" />
          <Select label="Preferred communication language" name="language" options={['English', 'Hindi', 'Bengali', 'French', 'Gujarati', 'Kannada', 'Malayalam', 'Marathi', 'Punjabi', 'Spanish', 'Tamil', 'Telugu', 'Urdu', 'Other']} />
          <div className="grid gap-3 rounded-lg border border-ink/30 bg-brand-wash p-3 sm:col-span-2 sm:grid-cols-2">
            <div>
              <p className="text-sm font-bold">Email verification</p>
              <p className="mt-1 text-sm leading-relaxed">We email a 6-digit code to the parent or guardian. Enter it before payment.</p>
              <button type="button" className={`${action} mt-2`} disabled={sending || !open} onClick={sendCode}>{sending ? 'Sending…' : codeSent ? 'Send code again' : 'Send code'}</button>
              {codeNote && <p className="mt-2 text-sm font-bold" role="status">{codeNote}</p>}
            </div>
            <Field label="Email code *" required><input name="emailCode" className={inputStyle} inputMode="numeric" maxLength={6} pattern="[0-9]{6}" title="Enter the 6-digit code sent to the email address." required /></Field>
          </div>
        </Section>

        <Section letter="D" title="Artwork information" caption="Parents may help with the written fields. The child must create the artwork independently.">
          <Field label="Competition month (assigned)" required><input className={inputStyle} readOnly value={competitionMonth} /></Field>
          <Field label="Competition theme (assigned)" required><textarea className={`${inputStyle} resize-none`} rows={2} readOnly value={theme} /></Field>
          <Input label="Artwork title *" name="artworkTitle" required />
          <Select label="Paper size *" name="paperSize" required options={['A4', 'A3', 'Other']} />
          <div className="sm:col-span-2">
            <Field label="Inspiration behind the artwork"><textarea name="inspiration" className={inputStyle} rows={3} aria-describedby="word-limit" onChange={event => {
              const count = event.currentTarget.value.trim().split(/\s+/).filter(Boolean).length
              setWords(count)
              event.currentTarget.setCustomValidity(count > 150 ? 'Use no more than 150 words.' : '')
            }} /></Field>
            <p id="word-limit" className={`mt-1 text-sm ${words > 150 ? 'font-bold text-red-800' : 'text-copy'}`}>{words} / 150 words</p>
          </div>
          <div className="sm:col-span-2"><Field label="Story behind the artwork"><textarea name="story" className={inputStyle} rows={3} /></Field></div>
          <Field label="Artwork completion date"><input name="completedOn" className={inputStyle} type="date" max={dateMax} /></Field>
          <fieldset className="min-w-0 sm:col-span-2">
            <legend className="text-sm font-bold">Art materials used * <span className="font-medium">(choose at least one)</span></legend>
            <div className="mt-2 flex flex-wrap gap-2">{DOODLE_MATERIALS.map((material, index) => <label className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-500 bg-white px-2 text-sm font-semibold" key={material}><input type="checkbox" className="size-4 accent-brand" ref={index === 0 ? firstMaterial : undefined} checked={selectedMaterials.includes(material)} onChange={e => setSelectedMaterials(previous => e.target.checked ? [...previous, material] : previous.filter(item => item !== material))} />{material}</label>)}</div>
            {attempted && !selectedMaterials.length && <p role="alert" className="mt-2 text-sm font-bold text-red-800">Choose at least one art material.</p>}
            <p className="mt-2 text-sm leading-relaxed text-copy">No drawing tablets, computer-generated illustrations, digital tracing, AI generation or enhancement, or tools such as Photoshop, Illustrator, Canva, and Procreate.</p>
          </fieldset>
        </Section>

        <Section letter="E" title="Artwork files" caption="Use a clear, well-lit photo or scan of the drawing on landscape paper (A4 or A3 recommended). No watermarks or digital enhancement; basic cropping and rotation are allowed. Keep the original until results are announced.">
          <ImageInput label="Artwork image *" name="artwork" required />
          <ImageInput label="Work-in-progress photograph" name="progress" />
        </Section>

        <Section letter="F" title="Entry and fee review" caption="Only one entry per participant per competition period. The fee is charged when you register.">
          {!nationality && <Field label="Fee category *" required><select name="feeCategory" className={inputStyle} value={feeClass} required onChange={e => setFeeClass(e.target.value)}><option value="">Choose fee category</option><option value="indian">Indian national</option><option value="foreign">Foreign national</option></select></Field>}
          <div className="self-end rounded-lg border border-ink/30 bg-brand-soft px-3 py-2 text-sm"><span className="block font-semibold">Registration fee</span><strong aria-live="polite">{fee}</strong></div>
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold sm:col-span-2"><input name="guardianConfirm" type="checkbox" required className="size-4 shrink-0 accent-brand" />I’m the parent or legal guardian. The child created this hand-drawn artwork independently, and this is their only entry for this period. *</label>
          <div className="sm:col-span-2"><button type="submit" className={action} disabled={submitting || !open || saved}>{submitting ? 'Registering…' : 'Pay and register'}</button></div>
          {feedback && <p ref={confirmation} role="status" className="rounded-lg border border-ink/30 bg-brand-wash p-3 text-sm font-bold sm:col-span-2">{feedback}</p>}
        </Section>
      </form>
    </div>
  </div>
}
