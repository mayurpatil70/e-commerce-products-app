import { api } from '../api.js'
import { Empty, Loaded, Title, useLoad } from '../components/ui.jsx'
import { when } from '../format.js'
import { useStore } from '../store.jsx'

export default function Enquiries() {
  const { notify } = useStore()
  const enquiries = useLoad('enquiries', () => api.get('/admin/enquiries'))
  const mark = (e) => api.post(`/admin/enquiries/${e.id}/handled`, { value: !e.handled }).then(enquiries.reload, (x) => notify(x.message, true))
  return (
    <>
      <Title>Enquiries</Title>
      <Loaded from={enquiries}>
        {(list) => (list.length === 0 ? <Empty title="No enquiries yet" /> : (
          <ul className="messages">
            {list.map((e) => (
              <li key={e.id} className={e.handled ? 'done' : ''}>
                <h2>{e.subject}</h2>
                <p><b>{e.name}</b>, <a href={`tel:+91${e.phone}`}>{e.phone}</a>{e.email && <>, <a href={`mailto:${e.email}`}>{e.email}</a></>} <span className="muted">{when(e.createdAt)}</span></p>
                <p className="pre">{e.message}</p>
                <button className="btn small ghost" onClick={() => mark(e)}>{e.handled ? 'Mark as open' : 'Mark as answered'}</button>
              </li>
            ))}
          </ul>
        ))}
      </Loaded>
    </>
  )
}
