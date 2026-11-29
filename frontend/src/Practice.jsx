import { useState } from "react"

const BASE = import.meta.env.VITE_API_URL || "http://localhost:3000"
const API = `${BASE}/api`

export default function Practice({ token }) {
  const [topic, setTopic] = useState("Node.js")
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function post(path, body) {
    setLoading(true)
    setError("")
    try {
      const res = await fetch(`${API}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      return data
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  async function getQuestion() {
    const data = await post("/question", { topic })
    if (!data) return
    setQuestion(data.question)
    setAnswer("")
    setResult(null)
  }

  async function checkAnswer() {
    const data = await post("/evaluate", { question, answer })
    if (data) setResult(data)
  }

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", padding: 16 }}>
      <h1>AI Mock Interviewer</h1>

      <input value={topic} onChange={e => setTopic(e.target.value)} />
      <button onClick={getQuestion} disabled={loading || !topic}>
        Get question
      </button>

      {question && (
        <>
          <h3>{question}</h3>
          <textarea
            rows="6"
            style={{ width: "100%" }}
            value={answer}
            onChange={e => setAnswer(e.target.value)}
          />
          <button onClick={checkAnswer} disabled={loading || !answer}>
            Check answer
          </button>
        </>
      )}

      {loading && <p>Please wait...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {result && (
        <div>
          <h2>Score: {result.score}/10</h2>
          <p><b>Missing:</b> {result.missing}</p>
          <p><b>Better answer:</b> {result.betterAnswer}</p>
        </div>
      )}
    </div>
  )
}