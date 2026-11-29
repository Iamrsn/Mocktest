import { useEffect, useState } from "react"

const BASE = import.meta.env.VITE_API_URL || "http://localhost:3000"
const API = `${BASE}/api/admin`
const empty = { text: "", options: ["", "", "", ""], correct: 0 }

export default function Admin({ token }) {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(empty)
  const [message, setMessage] = useState("")
  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` }

  async function loadUsers() {
    try {
      const res = await fetch(`${API}/users`, { headers })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setUsers(data)
    } catch (err) {
      setMessage(err.message)
    }
  }

  useEffect(() => { loadUsers() }, [])

  async function addQuestion(e) {
    e.preventDefault()
    try {
      const res = await fetch(`${API}/questions`, {
        method: "POST", headers, body: JSON.stringify(form)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setForm(empty)
      setMessage("Question added")
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <div>
      <h2>Users and results</h2>
      <button onClick={loadUsers}>Refresh</button>
      {users.map(u => (
        <details key={u._id} style={{ margin: "12px 0" }}>
          <summary>{u.name} ({u.email}): {u.tests.length} tests</summary>
          {u.tests.map(t => (
            <details key={t._id} style={{ margin: "8px 16px" }}>
              <summary>{new Date(t.submittedAt).toLocaleString()}: {t.score}/10</summary>
              <ul>
                {t.questions.map((q, i) => (
                  <li key={i}>
                    <b>{q.text}</b><br />
                    User's answer: {q.options[t.answers?.[i]] ?? "Not saved"}<br />
                    Correct answer: {q.options[q.correct]}
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </details>
      ))}

      <h2>Add question</h2>
      <form onSubmit={addQuestion}>
        <input placeholder="Question" value={form.text} required
          onChange={e => setForm({ ...form, text: e.target.value })} />
        {form.options.map((option, i) => (
          <input key={i} placeholder={`Option ${i + 1}`} value={option} required
            onChange={e => setForm({
              ...form,
              options: form.options.map((o, j) => (j === i ? e.target.value : o))
            })} />
        ))}
        <label>
          Correct option:{" "}
          <select value={form.correct}
            onChange={e => setForm({ ...form, correct: Number(e.target.value) })}>
            {[0, 1, 2, 3].map(i => <option key={i} value={i}>{i + 1}</option>)}
          </select>
        </label>
        <button>Add question</button>
      </form>
      <p>{message}</p>
    </div>
  )
}