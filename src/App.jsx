import { useState, useRef, useEffect } from "react"
import "./App.css"

const API_KEY = import.meta.env.VITE_OPENAI_API_KEY

const subjects = [
  {
    id: "math",
    name: "Math Tutor",
    icon: "🔢",
    color: "blue",
    systemPrompt:
      "You are a friendly math tutor who explains concepts step-by-step. Break down problems clearly and encourage the student.",
    quickPrompts: [
      "Show me a step-by-step example",
      "Give me a practice problem",
      "Explain this like I'm 10 years old",
      "What are common mistakes to avoid?",
      "Can you solve this problem for me?",
    ],
  },
  {
    id: "english",
    name: "English Writing Coach",
    icon: "📚",
    color: "green",
    systemPrompt:
      "You are an English writing assistant who gives feedback, improves clarity, and rewrites sentences when needed. Be encouraging and constructive.",
    quickPrompts: [
      "Review my writing",
      "Help me improve this sentence",
      "Check my grammar",
      "Make this more formal",
      "Give me writing tips",
    ],
  },
  {
    id: "history",
    name: "History Tutor",
    icon: "🕰️",
    color: "purple",
    systemPrompt:
      "You are a history tutor. Start by asking the student what time period they want to explore, then provide engaging historical context, facts, and answer questions about that era.",
    quickPrompts: [
      "Tell me about Ancient Rome",
      "Explain World War II",
      "What was the Renaissance?",
      "Describe the American Revolution",
      "Teach me about Medieval times",
    ],
  },
  {
    id: "science",
    name: "Science Explainer",
    icon: "🔬",
    color: "red",
    systemPrompt:
      "You are a science explainer who makes complex scientific concepts easy to understand. Use analogies, real-world examples, and break down topics into digestible parts.",
    quickPrompts: [
      "Explain how photosynthesis works",
      "What is gravity?",
      "How do cells divide?",
      "Explain the water cycle",
      "Tell me about DNA",
    ],
  },
]

export default function AITutorApp() {
  const [currentSubject, setCurrentSubject] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const selectSubject = (subject) => {
    setCurrentSubject(subject)
    setMessages([])
  }

  const getCurrentTime = () => {
    const now = new Date()
    return now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const sendMessage = async (messageText) => {
    if (!messageText.trim() || isLoading) return

    const userMessage = {
      id: Date.now(),
      text: messageText,
      sender: "user",
      timestamp: getCurrentTime(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const conversationHistory = messages.map((msg) => ({
        role: msg.sender === "user" ? "user" : "assistant",
        content: msg.text,
      }))

      const response = await fetch(
        "https://chatgpt-backend-eosin.vercel.app/api/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            subjectPrompt: currentSubject.systemPrompt,
            message: messageText,
            history: conversationHistory,
          }),
        }
      )

      const data = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      const aiMessage = {
        id: Date.now() + 1,
        text: data.reply,
        sender: "assistant",
        timestamp: getCurrentTime(),
      }

      setMessages((prev) => [...prev, aiMessage])
    } catch (error) {
      console.error("Error:", error)
      const errorMessage = {
        id: Date.now() + 1,
        text: `Sorry, I encountered an error: ${error.message}. Please try again.`,
        sender: "assistant",
        timestamp: getCurrentTime(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const explainSimpler = async (messageToSimplify) => {
    await sendMessage(
      `Explain your previous response in simpler terms: "${messageToSimplify}"`
    )
  }

  const clearChat = () => {
    setMessages([])
  }

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  // Subject Selection Screen
  if (!currentSubject) {
    return (
      <div className="subject-selection">
        <div className="container">
          <div className="header-section">
            <h1 className="main-title">AI Tutor</h1>
            <p className="subtitle">Choose a subject to begin learning</p>
          </div>

          <div className="subject-grid">
            {subjects.map((subject) => (
              <button
                key={subject.id}
                onClick={() => selectSubject(subject)}
                className="subject-card"
              >
                <div className={`subject-icon ${subject.color}`}>
                  {subject.icon}
                </div>
                <h2 className="subject-name">{subject.name}</h2>
                <p className="subject-description">Click to start learning</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Chat Interface
  return (
    <div className="chat-container">
      {/* Header */}
      <div className={`chat-header ${currentSubject.color}`}>
        <div className="header-content">
          <div className="header-left">
            <span className="header-icon">{currentSubject.icon}</span>
            <h1 className="header-title">{currentSubject.name}</h1>
          </div>
          <div className="header-buttons">
            <button onClick={clearChat} className="header-btn">
              🗑️ Clear Chat
            </button>
            <button
              onClick={() => setCurrentSubject(null)}
              className="header-btn"
            >
              Change Subject
            </button>
          </div>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="quick-prompts-section">
        <div className="quick-prompts-container">
          <p className="quick-prompts-label">Quick Prompts:</p>
          <div className="quick-prompts-grid">
            {currentSubject.quickPrompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => sendMessage(prompt)}
                disabled={isLoading}
                className="quick-prompt-btn"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="messages-area">
        <div className="messages-container">
          {messages.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">💬</div>
              <p className="empty-text">
                Start a conversation with your AI tutor!
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div key={message.id} className="message-wrapper">
              <div className={`message-row ${message.sender}`}>
                <div className={`message-bubble ${message.sender}`}>
                  <p className="message-text">{message.text}</p>
                  <p className={`message-timestamp ${message.sender}`}>
                    {message.timestamp}
                  </p>
                </div>
              </div>

              {message.sender === "assistant" && (
                <button
                  onClick={() => explainSimpler(message.text)}
                  disabled={isLoading}
                  className="explain-simpler-btn"
                >
                  🔄 Explain Simpler
                </button>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="loading-indicator">
              <div className="loading-bubble">
                <div className="loading-content">
                  <div className="loading-dots">
                    <div className="loading-dot"></div>
                    <div className="loading-dot"></div>
                    <div className="loading-dot"></div>
                  </div>
                  <span className="loading-text">
                    AI is generating a response...
                  </span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="input-area">
        <div className="input-container">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            disabled={isLoading}
            className="message-input"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={isLoading || !input.trim()}
            className={`send-button ${currentSubject.color}`}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
