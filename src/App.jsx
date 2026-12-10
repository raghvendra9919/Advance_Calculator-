import { useEffect, useMemo, useState } from 'react'

const keys = [
  { label: 'AC', action: 'clear', tone: 'utility' },
  { label: '±', action: 'sign', tone: 'utility' },
  { label: '%', action: 'percent', tone: 'utility' },
  { label: '÷', value: '/', tone: 'operator' },
  { label: '7', value: '7' }, { label: '8', value: '8' }, { label: '9', value: '9' },
  { label: '×', value: '*', tone: 'operator' },
  { label: '4', value: '4' }, { label: '5', value: '5' }, { label: '6', value: '6' },
  { label: '−', value: '-', tone: 'operator' },
  { label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' },
  { label: '+', value: '+', tone: 'operator' },
  { label: '0', value: '0', wide: true },
  { label: '.', value: '.' },
  { label: '=', action: 'equals', tone: 'operator' },
]

const cleanNumber = (number) => Number.isInteger(number) ? String(number) : String(Number(number.toFixed(10)))
const evaluate = (expression) => {
  if (!expression || !/^[0-9+\-*/.()\s]+$/.test(expression)) throw new Error('Invalid expression')
  const result = Function(`"use strict"; return (${expression})`)()
  if (!Number.isFinite(result)) throw new Error('Invalid result')
  return cleanNumber(result)
}

export default function App() {
  const [expression, setExpression] = useState('')
  const [result, setResult] = useState('0')
  const [history, setHistory] = useState([])
  const [isResult, setIsResult] = useState(false)

  const formattedExpression = useMemo(() => expression.replaceAll('*', ' × ').replaceAll('/', ' ÷ '), [expression])

  const append = (value) => {
    const operators = '+-*/'
    const current = isResult && !operators.includes(value) ? '' : expression
    const last = current.at(-1)
    if (operators.includes(value) && operators.includes(last)) {
      setExpression(current.slice(0, -1) + value)
    } else {
      setExpression(current + value)
    }
    setIsResult(false)
  }

  const calculate = () => {
    try {
      const answer = evaluate(expression)
      setResult(answer)
      setHistory((items) => [{ expression: formattedExpression, answer }, ...items].slice(0, 4))
      setIsResult(true)
    } catch {
      setResult('Error')
      setIsResult(true)
    }
  }

  const operate = (key) => {
    if (key.value) return append(key.value)
    if (key.action === 'clear') { setExpression(''); setResult('0'); setIsResult(false) }
    if (key.action === 'equals') calculate()
    if (key.action === 'sign') setExpression((value) => value ? `-(${value})` : value)
    if (key.action === 'percent') setExpression((value) => value ? `(${value})/100` : value)
  }

  useEffect(() => {
    const onKeyDown = (event) => {
      if (/^[0-9.+\-*/]$/.test(event.key)) { event.preventDefault(); append(event.key) }
      if (event.key === 'Enter' || event.key === '=') { event.preventDefault(); calculate() }
      if (event.key === 'Backspace') { event.preventDefault(); setExpression((value) => value.slice(0, -1)); setIsResult(false) }
      if (event.key === 'Escape') { setExpression(''); setResult('0'); setIsResult(false) }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [expression, isResult, formattedExpression])

  return <main className="app-shell">
    <section className="calculator" aria-label="Calculator">
      <header><div className="brand"><span className="brand-mark">◌</span><span>ORBIT</span></div><span className="status">Online</span></header>
      <div className="display" aria-live="polite">
        <p className="expression">{formattedExpression || 'Ready to calculate'}</p>
        <output>{result}</output>
      </div>
      <div className="keypad">
        {keys.map((key) => <button key={key.label} onClick={() => operate(key)} className={`${key.tone || ''} ${key.wide ? 'wide' : ''}`} aria-label={key.label}>{key.label}</button>)}
      </div>
    </section>
    <aside className="history-panel">
      <div><p className="eyebrow">SESSION</p><h1>Calculation<br/>history</h1></div>
      <div className="history-list">
        {history.length ? history.map((item, index) => <button className="history-item" key={`${item.expression}-${index}`} onClick={() => { setExpression(item.answer); setResult(item.answer); setIsResult(true) }}><span>{item.expression}</span><strong>= {item.answer}</strong></button>) : <p className="empty">Your recent calculations will appear here.</p>}
      </div>
      <p className="hint">Use your keyboard too: Enter to solve, Esc to clear.</p>
    </aside>
  </main>
}
