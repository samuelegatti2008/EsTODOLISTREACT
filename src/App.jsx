import { useState, useEffect } from "react"
import "./App.css"

const CHIAVE = "todo-tasks"
const CHIAVE_NOME = "todo-nome"

export default function App() {

  /* ================= 1. STATO ================= */

  const [tasks, setTasks] = useState(() => {
    const testo = localStorage.getItem(CHIAVE)
    if (testo === null) return []
    try {
      const dati = JSON.parse(testo)
      return Array.isArray(dati) ? dati : []
    } catch (errore) {
      console.error("Dati salvati non validi, riparto da zero:", errore.message)
      return []
    }
  })

  const [nuovoTask, setNuovoTask] = useState("")
  const [nome, setNome] = useState(() => localStorage.getItem(CHIAVE_NOME) || "")
  const [inputNome, setInputNome] = useState("")

  /* ================= 2. PERSISTENZA ================= */

  useEffect(() => {
    localStorage.setItem(CHIAVE, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    if (nome) {
      localStorage.setItem(CHIAVE_NOME, nome)
    }
  }, [nome])

  /* ================= 3. AZIONI ================= */

  function handleAddTask(evento) {
    evento.preventDefault()
    const pulito = nuovoTask.trim()
    if (pulito === "") return
    setTasks([
      ...tasks,
      { id: Date.now(), title: pulito, completed: false }
    ])
    setNuovoTask("")
  }

  function toggleTask(id) {
    setTasks(
      tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    )
  }

  function deleteTask(evento, id) {
    // Impedisce che il click sul bottone "×" faccia scattare anche il click sul <li>
    evento.stopPropagation()
    setTasks(tasks.filter((t) => t.id !== id))
  }

  function deleteCompletati() {
    if (!window.confirm("Elimino tutti i task completati?")) return
    setTasks(tasks.filter((t) => !t.completed))
  }

  function handleSalvaNome() {
    const valore = inputNome.trim()
    if (valore === "") return
    setNome(valore)
  }

  /* ================= 4. DATI DERIVATI ================= */

  const tasksOrdinati = [...tasks].sort((a, b) => a.completed - b.completed)
  const totali = tasks.length
  const completati = tasks.filter((t) => t.completed).length
  const restanti = totali - completati

  let frase
  if (totali === 0) {
    frase = "Non hai task. Buona giornata."
  } else if (restanti === 0) {
    frase = "Fatto tutto. Complimenti."
  } else {
    frase = `Ti restano ${restanti} task su ${totali}.`
  }

  /* ================= 5. VIEW ================= */

  return (
    <main>
      <h1>I miei Task</h1>
      <div id="benvenuto">
        {nome ? (
          <p>Bentornato, {nome}</p>
        ) : (
          <>
            <input
              type="text"
              placeholder="Come ti chiami?"
              value={inputNome}
              onChange={(e) => setInputNome(e.target.value)}
            />
            <button type="button" onClick={handleSalvaNome}>
              Salva
            </button>
          </>
        )}
      </div>
      <form onSubmit={handleAddTask}>
        <input
          type="text"
          placeholder="Nuovo task..."
          value={nuovoTask}
          onChange={(e) => setNuovoTask(e.target.value)}
        />
        <button type="submit">Aggiungi</button>
      </form>
      <ul>
        {tasksOrdinati.map((t) => (
          <li
            key={t.id}
            className={t.completed ? "fatto" : ""}
            onClick={() => toggleTask(t.id)}
          >
            <span className="titolo">{t.title}</span>
            <button
              type="button"
              className="elimina"
              onClick={(e) => deleteTask(e, t.id)}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <p id="info">
        Totali: {totali} · Completati: {completati}
      </p>
      <p id="messaggio">{frase}</p>
      {completati > 0 && (
        <div id="azioni">
          <button type="button" onClick={deleteCompletati}>
            Elimina completati ({completati})
          </button>
        </div>
      )}
    </main>
  )
}