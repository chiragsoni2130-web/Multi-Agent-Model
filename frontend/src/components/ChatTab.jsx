import { useState, useEffect, useRef } from 'react'
import { useOffice } from '../context/OfficeContext'
import { sendMessage } from '../api.js'

function ChatTab() {
  const { messages } = useOffice()
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [chatError, setChatError] = useState(null)
  const bottomRef = useRef(null)

  // Scroll to the newest message when one arrives
  useEffect(() => {
    bottomRef.current?.scrollIntoView()
  }, [messages.length])

  async function handleSend(event) {
    // Stop the browser from reloading the page
    event.preventDefault()

    // 1. Trim the text, and stop if it's empty
    const cleanText = text.trim()
    if (cleanText === '') {
      return
    }

    // 2. Mark as sending and clear any old error
    setSending(true)
    setChatError(null)

    try {
      // 3. Send the message, then empty the input
      await sendMessage(cleanText)
      setText('')
    } catch (err) {
      // 4. Show what went wrong
      setChatError(err.message)
    } finally {
      // 5. Always re-enable the button
      setSending(false)
    }
  }

  return (
    <div>
      <div className="chat-list">
        {messages.map((m) => (
          <div key={m.id} className={`message sender-${m.sender}`}>
            {m.content}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message the manager"
          maxLength={2000}
        />
        <button type="submit" disabled={sending}>
          {sending ? 'Sending...' : 'Send'}
        </button>
      </form>
      {chatError && <p>{chatError}</p>}
    </div>
  )
}

export default ChatTab