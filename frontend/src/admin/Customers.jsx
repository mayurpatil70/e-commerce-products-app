import { useState } from 'react'
import { api, query } from '../api.js'
import { Empty, Loaded, Problem, Title, useAction, useLoad } from '../components/ui.jsx'
import { when } from '../format.js'
import { useStore } from '../store.jsx'
import { ConfirmButton, Table } from './parts.jsx'

export default function Customers() {
  const { notify } = useStore()
  const [q, setQ] = useState('')
  const [link, setLink] = useState(null)
  const { error, run } = useAction()
  const customers = useLoad(q, () => api.get(`/admin/customers${query({ q })}`))
  const makeLink = (c) => run(async () => {
    const { token } = await api.post(`/admin/customers/${c.id}/reset-link`)
    setLink({ name: c.name, url: `${window.location.origin}/reset-password?token=${token}` })
  })
  const setActive = (c) => run(async () => {
    await api.post(`/admin/customers/${c.id}/active`, { value: !c.active })
    notify(c.active ? 'Account switched off' : 'Account switched on')
    customers.reload()
  })
  return (
    <>
      <Title>Customers</Title>
      <form className="row" onSubmit={(e) => { e.preventDefault(); setQ(new FormData(e.currentTarget).get('q').trim()) }}>
        <input name="q" type="search" aria-label="Search customers" placeholder="Name, email or phone" /><button className="btn">Search</button>
      </form>
      <Problem>{error}</Problem>
      {link && (
        <div className="notice">
          <p>Password link for {link.name}. Check it is really them before you send it. It works once, for 24 hours.</p>
          <input readOnly value={link.url} aria-label="Password link" onFocus={(e) => e.target.select()} />
          <div className="row"><button className="btn small" onClick={() => navigator.clipboard.writeText(link.url).then(() => notify('Link copied'), () => notify('Select the link and copy it by hand', true))}>Copy link</button><button className="btn small ghost" onClick={() => setLink(null)}>Close</button></div>
        </div>
      )}
      <Loaded from={customers}>
        {(list) => (list.length === 0 ? <Empty title="No customers found" /> : (
          <Table head={['Customer', 'Phone', 'Orders', 'Tours', 'Joined', '']}>
            {list.map((c) => (
              <tr key={c.id}>
                <td>{c.name} {!c.active && <span className="badge bad">Off</span>}<br /><small>{c.email}</small></td>
                <td>{c.phone}</td><td>{c.orderCount}</td><td>{c.bookingCount}</td><td>{when(c.createdAt).split(',')[0]}</td>
                <td><div className="row"><button className="link" onClick={() => makeLink(c)}>Password link</button>{c.active ? <ConfirmButton question="Block sign-in?" onConfirm={() => setActive(c)}>Switch off</ConfirmButton> : <button className="link" onClick={() => setActive(c)}>Switch on</button>}</div></td>
              </tr>
            ))}
          </Table>
        ))}
      </Loaded>
    </>
  )
}
