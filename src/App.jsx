import React, { useEffect, useRef, useState } from 'react'

function tokenize(text) {
    // split into tokens but preserve spaces and newlines
    // we'll split by capturing whitespace
    const parts = text.split(/(\s+)/)
    // further split tokens that contain newlines into newline tokens and others
    const tokens = []
    parts.forEach(part => {
        if (part.includes('\n')) {
            const sub = part.split(/(\n)/)
            sub.forEach(s => { if (s !== '') tokens.push(s) })
        } else if (part !== '') {
            tokens.push(part)
        }
    })
    return tokens
}

export default function App() {
    const initialText = 'Đây là dòng đầu tiên của summary về tôi. Tôi muốn kiểm tra xem phần nào bị wrap sang dòng sau.\nDòng tiếp theo là một ví dụ.'
    const [text, setText] = useState(initialText)
    const [firstLine, setFirstLine] = useState('')
    const [rest, setRest] = useState('')
    const [wrapped, setWrapped] = useState(false)
    const [onFirstFlags, setOnFirstFlags] = useState([]) // boolean array per token
    const [locked, setLocked] = useState(false)
    const [pinnedFlags, setPinnedFlags] = useState(null)
    const containerRef = useRef(null)

    const tokens = tokenize(text)

    const recalc = () => {
        const container = containerRef.current
        if (!container) return
        const wordNodes = Array.from(container.querySelectorAll('.token'))
        if (wordNodes.length === 0) {
            setFirstLine('')
            setRest('')
            setWrapped(false)
            setOnFirstFlags([])
            return
        }
        const offsets = wordNodes.map(n => n.offsetTop)
        const minTop = Math.min(...offsets)
        const flags = []
        const firstLineWords = []
        const restWords = []
        wordNodes.forEach(n => {
            const txt = n.getAttribute('data-text')
            const isFirst = n.offsetTop === minTop
            flags.push(isFirst)
            if (isFirst) {
                firstLineWords.push(txt)
                n.classList.add('on-first')
            } else {
                restWords.push(txt)
                n.classList.remove('on-first')
            }
        })
        const joinTokens = arr => arr.join('')
        setFirstLine(joinTokens(firstLineWords).replace(/\n/g, ''))
        setRest(joinTokens(restWords).replace(/\n/g, ''))
        setWrapped(restWords.length > 0)
        setOnFirstFlags(flags)
        return flags
    }

    // Recalculate when text changes unless locked
    useEffect(() => {
        if (locked) return
        // small timeout to ensure DOM updated after render
        const id = setTimeout(() => recalc(), 0)
        return () => clearTimeout(id)
    }, [text, locked])

    // When lock toggled ON, pin current flags
    useEffect(() => {
        if (locked) {
            setPinnedFlags(onFirstFlags.slice())
        } else {
            setPinnedFlags(null)
        }
    }, [locked])

    const handleRecalculate = () => {
        const flags = recalc()
        if (flags && flags.length > 0) setOnFirstFlags(flags)
    }

    const handleReset = () => {
        setText('')
        setOnFirstFlags([])
        setFirstLine('')
        setRest('')
        setWrapped(false)
        setLocked(false)
        setPinnedFlags(null)
    }

    const toggleToken = (index) => {
        // allow manual toggle of which tokens are on-first
        const next = onFirstFlags.slice()
        // ensure array length matches tokens
        while (next.length < tokens.length) next.push(false)
        next[index] = !next[index]
        setOnFirstFlags(next)
        // update DOM classes to reflect manual selection
        const node = containerRef.current?.querySelectorAll('.token')[index]
        if (node) {
            if (next[index]) node.classList.add('on-first')
            else node.classList.remove('on-first')
        }
        // update derived first/rest text
        const firstWords = tokens.filter((t, i) => next[i]).join('').replace(/\n/g, '')
        const restWords = tokens.filter((t, i) => !next[i]).join('').replace(/\n/g, '')
        setFirstLine(firstWords)
        setRest(restWords)
        setWrapped(restWords.length > 0)
    }

    const exportJSON = () => {
        const payload = { title: 'Aboutme', firstLine, rest }
        const txt = JSON.stringify(payload, null, 2)
        // show in a new window/tab
        const w = window.open('', '_blank')
        if (w) w.document.write('<pre>' + txt + '</pre>')
        else alert(txt)
    }

    return (
        <div className="app-root">
            <h1>Aboutme</h1>
            <div className="layout">
                <div className="panel">
                    <h3>Summary input</h3>
                    <textarea
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder="Nhập summary về bạn ở đây"
                        rows={6}
                    />
                    <div className="controls">
                        <button onClick={handleRecalculate}>Recalculate</button>
                        <button onClick={handleReset}>Reset</button>
                        <label className="lock">
                            <input type="checkbox" checked={locked} onChange={e => setLocked(e.target.checked)} />
                            Lock first-line
                        </label>
                        <button onClick={exportJSON}>Export JSON</button>
                    </div>
                </div>

                <div className="panel">
                    <h3>Rendered content (300px wide)</h3>
                    <div className="display-box" ref={containerRef}>
                        {tokens.map((t, i) => {
                            if (t === '\n') return <span key={i} className="token" data-text={t}><br /></span>
                            if (/^\s+$/.test(t)) {
                                const safe = t.replace(/ /g, '\u00A0')
                                return (
                                    <span key={i} className="token space" data-text={t}>
                                        {safe}
                                    </span>
                                )
                            }
                            const isOnFirst = (pinnedFlags ? pinnedFlags[i] : onFirstFlags[i]) || false
                            return (
                                <span key={i} className={`token word ${isOnFirst ? 'on-first' : ''}`} data-text={t}>
                                    {t}
                                </span>
                            )
                        })}
                    </div>

                    <div className="info">
                        <div><strong>First visible line:</strong> <span className="flag first-line">{firstLine || <i>(empty)</i>}</span></div>
                        <div><strong>Remaining:</strong> <span className="flag rest">{rest || <i>(none)</i>}</span></div>
                        <div><strong>Wrapped to next lines?</strong> <span className={wrapped ? 'flag true' : 'flag false'}>{wrapped ? 'Yes' : 'No'}</span></div>
                    </div>

                    <div className="token-inspector">
                        <strong>Tokens (click to toggle first-line)</strong>
                        <div className="token-list">
                            {tokens.map((t, i) => {
                                const label = t === '\n' ? '\\n' : (/^\s+$/.test(t) ? '␣' : t)
                                const flag = (pinnedFlags ? pinnedFlags[i] : onFirstFlags[i]) || false
                                return (
                                    <button key={i} className={`token-chip ${flag ? 'on-first' : ''}`} onClick={() => toggleToken(i)} title={`#${i}`}>
                                        <span className="idx">{i}</span>
                                        <span className="txt">{label}</span>
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <div className="legend">
                <strong>Legend:</strong>
                <div><span className="sample first-line">&nbsp;</span> first line tokens</div>
                <div><span className="sample rest">&nbsp;</span> rest tokens</div>
            </div>
        </div>
    )
}
