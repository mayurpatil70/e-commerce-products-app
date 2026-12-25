import { useState } from 'react'
import { useLocation } from 'react-router'
import { api } from '../api.js'
import { Field, PhoneField, Problem, Title, useAction } from '../components/ui.jsx'
import SidePanel from '../components/SidePanel.jsx'
import { SITE } from '../site.js'
import { useStore } from '../store.jsx'

/** Waits for the sign-in check, so the form can fill in the customer's own details. */
export function EnquiryForm(props) {
  const { ready } = useStore()
  return ready ? <Form {...props} /> : <p className="loading" role="status">Loading</p>
}

function Form({ subject, message, messageLabel, button, extra, subjectLabel = 'Subject', compose = (m) => m }) {
  const { user } = useStore()
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', email: user?.email || '', subject, message })
  const [sent, setSent] = useState(false)
  const { busy, error, run } = useAction()
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  if (sent) return <p className="thanks" role="status">Message sent. We will call {form.phone} during working hours.</p>
  const send = (e) => {
    e.preventDefault()
    run(async () => {
      await api.post('/enquiries', { ...form, message: compose(form.message) })
      setSent(true)
    })
  }
  return (
    <form className="form" onSubmit={send}>
      <div className="two">
        <Field label="Your name" required maxLength={100} autoComplete="name" value={form.name} onChange={set('name')} />
        <PhoneField value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
      </div>
      <Field label="Email (optional)" type="email" maxLength={160} autoComplete="email" value={form.email} onChange={set('email')} />
      {extra}
      <Field label={subjectLabel} required maxLength={200} value={form.subject} onChange={set('subject')} />
      <Field label={messageLabel} as="textarea" rows={5} required maxLength={1600} value={form.message} onChange={set('message')} />
      <Problem>{error}</Problem>
      <button className="btn" disabled={busy}>{button}</button>
    </form>
  )
}

export function Contact() {
  const { state } = useLocation()
  return (
    <SidePanel>
      <Title>Contact us</Title>
      <p>We answer {SITE.hours}.{SITE.phone && ` Call ${SITE.phone}.`}</p>
      <EnquiryForm subject={state?.subject || ''} message="" messageLabel="Message" button="Send message" />
    </SidePanel>
  )
}

export function PlanTrip() {
  const { state } = useLocation()
  const [trip, setTrip] = useState({ month: '', people: '2' })
  return (
    <SidePanel>
      <Title>Plan a private trip</Title>
      <p>Tell us the place, the month and your group. We will call you with a day plan and a price.</p>
      <EnquiryForm
        subject={state?.subject || ''}
        message=""
        subjectLabel="Where do you want to go?"
        messageLabel="What would make this trip perfect?"
        button="Ask for a plan"
        compose={(m) => `Private trip. Month: ${trip.month || 'not fixed'}. People: ${trip.people}.\n${m}`}
        extra={(
          <div className="two">
            <Field label="Travel month (optional)" placeholder="March or April" maxLength={60} value={trip.month} onChange={(e) => setTrip({ ...trip, month: e.target.value })} />
            <Field label="How many people?" type="number" min={1} max={500} required value={trip.people} onChange={(e) => setTrip({ ...trip, people: e.target.value })} />
          </div>
        )}
      />
    </SidePanel>
  )
}
