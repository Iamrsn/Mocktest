import { useEffect, useState } from "react"
import Practice from "./Practice"
import Admin from "./Admin"

const BASE = import.meta.env.VITE_API_URL || "http://localhost:3000"
const API = `${BASE}/api`

async function api(path, token, body, method = body ? "POST" : "GET") {
  const res = await fetch(API + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` })
    },
    body: body && JSON.stringify(body)
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || "Request failed")
  return data
}

function Login({ onLogin }) {
  const [isNew, setIsNew] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", password: "" })
  const [message, setMessage] = useState("")
  const change = e => setForm({ ...form, [e.target.name]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    try {
      if (isNew) {
        await api("/register", null, form)
        setIsNew(false)
        setMessage("Registered. Now log in.")
      } else {
        onLogin(await api("/login", null, form))
      }
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>{isNew ? "Register" : "Login"}</h2>
      {isNew && <input name="name" placeholder="Name" value={form.name} onChange={change} required />}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} required />
      <button>{isNew ? "Register" : "Login"}</button>
      <button type="button" onClick={() => { setIsNew(!isNew); setMessage("") }}>
        {isNew ? "Back to login" : "New user?"}
      </button>
      <p>{message}</p>
    </form>
  )
}

function Test({ token }) {
  const [test, setTest] = useState(null)
  const [answers, setAnswers] = useState([])
  const [score, setScore] = useState(null)
  const [error, setError] = useState("")

  async function start() {
    try {
      const data = await api("/test/start", token, null, "POST")
      setTest(data)
      setAnswers(Array(10).fill(null))
      setScore(null)
      setError("")
    } catch (err) {
      setError(err.message)
    }
  }

  async function submit() {
    try {
      const data = await api(`/test/${test.testId}/submit`, token, { answers })
      setScore(data.score)
      setTest(null)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      {!test && <button onClick={start}>Start test</button>}
      {score !== null && <h2>Your score: {score}/10</h2>}
      <p>{error}</p>
      {test?.questions.map((q, i) => (
        <fieldset key={`${test.testId}-${i}`}>
          <legend>{i + 1}. {q.text}</legend>
          {q.options.map((option, j) => (
            <label key={j} style={{ display: "block" }}>
              <input
                type="radio"
                name={`q${i}`}
                checked={answers[i] === j}
                onChange={() => setAnswers(answers.map((a, k) => (k === i ? j : a)))}
              />
              {option}
            </label>
          ))}
        </fieldset>
      ))}
      {test && <button onClick={submit} disabled={answers.includes(null)}>Submit</button>}
    </div>
  )
}

function Dashboard({ token }) {
  const [results, setResults] = useState([])
  const [error, setError] = useState("")

  useEffect(() => {
    api("/test/my-results", token).then(setResults).catch(err => setError(err.message))
  }, [token])

  const best = results.length ? Math.max(...results.map(r => r.score)) : 0

  return (
    <div>
      <h2>My dashboard</h2>
      <p>{error}</p>
      <p>Tests: {results.length} | Best score: {best}/10</p>
      <ul>
        {results.map(r => (
          <li key={r._id}>{new Date(r.submittedAt).toLocaleString()}: {r.score}/10</li>
        ))}
      </ul>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [page, setPage] = useState("dashboard")

  if (!user) return <Login onLogin={setUser} />

  if (user.role === "admin") {
    return (
      <div style={{ maxWidth: 700, margin: "20px auto", padding: 16 }}>
        <p>Admin: {user.name}</p>
        <button onClick={() => setUser(null)}>Logout</button>
        <Admin token={user.token} />
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 700, margin: "20px auto", padding: 16 }}>
      <p>Hello, {user.name}</p>
      <button onClick={() => setPage("dashboard")}>Dashboard</button>
      <button onClick={() => setPage("test")}>Take test</button>
      <button onClick={() => setPage("practice")}>AI practice</button>
      <button onClick={() => { setUser(null); setPage("dashboard") }}>Logout</button>

      {page === "dashboard" && <Dashboard token={user.token} />}
      {page === "test" && <Test token={user.token} />}
      {page === "practice" && <Practice token={user.token} />}
    </div>
  )
}