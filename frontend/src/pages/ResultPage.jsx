import { useState, useContext, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import {
  FileText, MessageSquare, ListChecks, Sparkles,
  Send, ChevronDown, ChevronUp, CheckCircle2, XCircle,
  ArrowLeft, ToggleLeft, ToggleRight, Tag, BookOpen, Quote
} from 'lucide-react'
import { ThemeContext } from '../App'
import LoadingSpinner from '../components/LoadingSpinner'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const TABS = [
  { id: 'summary', label: 'Summary', icon: FileText },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'mcqs', label: 'MCQs', icon: ListChecks },
  { id: 'keypoints', label: 'Key Points', icon: Sparkles },
]

export default function ResultPage() {
  const { docId } = useParams()
  const { darkMode } = useContext(ThemeContext)
  const [activeTab, setActiveTab] = useState('summary')

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Back button */}
      <Link
        to="/upload"
        className={`inline-flex items-center gap-2 text-sm mb-6 px-3 py-1.5 rounded-lg transition-colors ${
          darkMode ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
        }`}
      >
        <ArrowLeft className="w-4 h-4" /> Upload another PDF
      </Link>

      {/* Tabs */}
      <div className={`flex gap-1 p-1 rounded-xl mb-8 ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md'
                : darkMode
                  ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="fade-in">
        {activeTab === 'summary' && <SummaryTab docId={docId} darkMode={darkMode} />}
        {activeTab === 'chat' && <ChatTab docId={docId} darkMode={darkMode} />}
        {activeTab === 'mcqs' && <MCQsTab docId={docId} darkMode={darkMode} />}
        {activeTab === 'keypoints' && <KeyPointsTab docId={docId} darkMode={darkMode} />}
      </div>
    </div>
  )
}


// ================= SUMMARY TAB =================
function SummaryTab({ docId, darkMode }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showBullets, setShowBullets] = useState(false)

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await axios.post(`${API_URL}/summarize`, { doc_id: docId })
        setData(res.data)
      } catch (error) {
        const msg = error.response?.data?.detail || 'Failed to generate summary.'
        toast.error(msg)
      } finally {
        setLoading(false)
      }
    }
    fetchSummary()
  }, [docId])

  if (loading) return <LoadingSpinner message="Generating summary..." />

  if (!data) return <ErrorState message="Could not load summary." />

  return (
    <div className="space-y-6">
      {/* Toggle */}
      <div className="flex items-center justify-between">
        <h2 className={`text-xl font-bold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
          Document Summary
        </h2>
        <button
          onClick={() => setShowBullets(!showBullets)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            darkMode ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {showBullets ? <ToggleRight className="w-5 h-5 text-blue-500" /> : <ToggleLeft className="w-5 h-5" />}
          {showBullets ? 'Bullet Points' : 'Paragraph'}
        </button>
      </div>

      <div className={`rounded-2xl p-6 border ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'}`}>
        {showBullets ? (
          <ul className="space-y-3">
            {(data.bullet_points || []).map((point, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center text-xs font-bold mt-0.5">
                  {i + 1}
                </span>
                <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>{point}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={`leading-relaxed text-lg ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            {data.paragraph_summary}
          </p>
        )}
      </div>
    </div>
  )
}


// ================= CHAT TAB =================
function ChatTab({ docId, darkMode }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'ve analyzed your document. Ask me anything about it!' }
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => { scrollToBottom() }, [messages])

  const handleSend = async () => {
    const text = input.trim()
    if (!text || sending) return

    setMessages(prev => [...prev, { role: 'user', content: text }])
    setInput('')
    setSending(true)

    try {
      const res = await axios.post(`${API_URL}/chat`, { doc_id: docId, user_message: text })
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.answer }])
    } catch (error) {
      const msg = error.response?.data?.detail || 'Failed to get response.'
      toast.error(msg)
      setMessages(prev => [...prev, { role: 'assistant', content: msg }])
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className={`rounded-2xl border overflow-hidden flex flex-col ${
      darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
    }`} style={{ height: '500px' }}>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} chat-bubble`}>
            <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-br-md'
                : darkMode
                  ? 'bg-gray-800 text-gray-200 rounded-bl-md'
                  : 'bg-gray-100 text-gray-800 rounded-bl-md'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start chat-bubble">
            <div className={`px-4 py-3 rounded-2xl rounded-bl-md ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className={`p-4 border-t ${darkMode ? 'border-gray-800 bg-gray-900/80' : 'border-gray-200 bg-gray-50'}`}>
        <div className="flex gap-2">
          <input
            id="chat-input"
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about the document..."
            disabled={sending}
            className={`flex-1 px-4 py-3 rounded-xl text-sm border outline-none transition-colors ${
              darkMode
                ? 'bg-gray-800 border-gray-700 text-gray-200 placeholder-gray-500 focus:border-blue-500'
                : 'bg-white border-gray-300 text-gray-800 placeholder-gray-400 focus:border-blue-500'
            }`}
          />
          <button
            onClick={handleSend}
            disabled={sending || !input.trim()}
            className="px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}


// ================= MCQs TAB =================
function MCQsTab({ docId, darkMode }) {
  const [mcqs, setMcqs] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [revealed, setRevealed] = useState({})

  useEffect(() => {
    const fetchMCQs = async () => {
      try {
        const res = await axios.post(`${API_URL}/generate-mcqs`, { doc_id: docId })
        setMcqs(res.data.mcqs)
      } catch (error) {
        const msg = error.response?.data?.detail || 'Failed to generate MCQs.'
        toast.error(msg)
      } finally {
        setLoading(false)
      }
    }
    fetchMCQs()
  }, [docId])

  if (loading) return <LoadingSpinner message="Generating questions..." />

  if (!mcqs || mcqs.length === 0) return <ErrorState message="Could not generate MCQs." />

  const selectAnswer = (qIndex, option) => {
    if (revealed[qIndex]) return
    setSelectedAnswers(prev => ({ ...prev, [qIndex]: option }))
  }

  const revealAnswer = (qIndex) => {
    setRevealed(prev => ({ ...prev, [qIndex]: true }))
  }

  return (
    <div className="space-y-6">
      <h2 className={`text-xl font-bold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
        Practice Questions
      </h2>

      {mcqs.map((mcq, qIndex) => (
        <div key={qIndex} className={`rounded-2xl p-6 border ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'}`}>
          <p className={`font-semibold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
            <span className="text-blue-500 mr-2">Q{qIndex + 1}.</span>
            {mcq.question}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            {(mcq.options || []).map((option, oIndex) => {
              const isSelected = selectedAnswers[qIndex] === option
              const isCorrect = revealed[qIndex] && option === mcq.correct_answer
              const isWrong = revealed[qIndex] && isSelected && option !== mcq.correct_answer

              return (
                <button
                  key={oIndex}
                  onClick={() => selectAnswer(qIndex, option)}
                  className={`text-left px-4 py-3 rounded-xl border text-sm transition-all ${
                    isCorrect
                      ? 'border-green-500 bg-green-500/10 text-green-500'
                      : isWrong
                        ? 'border-red-500 bg-red-500/10 text-red-500'
                        : isSelected
                          ? 'border-blue-500 bg-blue-500/10'
                          : darkMode
                            ? 'border-gray-700 hover:border-gray-600 text-gray-300'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {isCorrect && <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
                    {isWrong && <XCircle className="w-4 h-4 flex-shrink-0" />}
                    {option}
                  </span>
                </button>
              )
            })}
          </div>

          {selectedAnswers[qIndex] && !revealed[qIndex] && (
            <button
              onClick={() => revealAnswer(qIndex)}
              className="text-sm text-blue-500 hover:text-blue-400 font-medium"
            >
              Reveal Answer
            </button>
          )}

          {revealed[qIndex] && mcq.explanation && (
            <div className={`mt-3 p-3 rounded-lg text-sm ${
              darkMode ? 'bg-gray-800 text-gray-300' : 'bg-blue-50 text-gray-700'
            }`}>
              <strong className="text-blue-500">Explanation:</strong> {mcq.explanation}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}


// ================= KEY POINTS TAB =================
function KeyPointsTab({ docId, darkMode }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchKeyPoints = async () => {
      try {
        const res = await axios.post(`${API_URL}/key-points`, { doc_id: docId })
        setData(res.data)
      } catch (error) {
        const msg = error.response?.data?.detail || 'Failed to extract key points.'
        toast.error(msg)
      } finally {
        setLoading(false)
      }
    }
    fetchKeyPoints()
  }, [docId])

  if (loading) return <LoadingSpinner message="Extracting key points..." />

  if (!data) return <ErrorState message="Could not extract key points." />

  return (
    <div className="space-y-8">
      {/* Keywords */}
      {data.keywords && data.keywords.length > 0 && (
        <div>
          <h2 className={`text-xl font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
            <Tag className="w-5 h-5 text-blue-500" /> Keywords
          </h2>
          <div className="flex flex-wrap gap-2">
            {data.keywords.map((kw, i) => (
              <span
                key={i}
                className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                  darkMode
                    ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Definitions */}
      {data.definitions && Object.keys(data.definitions).length > 0 && (
        <div>
          <h2 className={`text-xl font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
            <BookOpen className="w-5 h-5 text-purple-500" /> Definitions
          </h2>
          <div className="space-y-3">
            {Object.entries(data.definitions).map(([term, def], i) => (
              <div
                key={i}
                className={`rounded-xl p-4 border ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'}`}
              >
                <dt className={`font-semibold mb-1 ${darkMode ? 'text-purple-400' : 'text-purple-700'}`}>
                  {term}
                </dt>
                <dd className={darkMode ? 'text-gray-300 text-sm' : 'text-gray-600 text-sm'}>
                  {def}
                </dd>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Important Sentences */}
      {data.important_sentences && data.important_sentences.length > 0 && (
        <div>
          <h2 className={`text-xl font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
            <Quote className="w-5 h-5 text-amber-500" /> Important Sentences
          </h2>
          <div className="space-y-3">
            {data.important_sentences.map((sentence, i) => (
              <div
                key={i}
                className={`flex gap-3 p-4 rounded-xl border ${
                  darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
                }`}
              >
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center text-xs font-bold mt-0.5">
                  {i + 1}
                </span>
                <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {sentence}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}


// ================= ERROR STATE =================
function ErrorState({ message }) {
  return (
    <div className="text-center py-16">
      <XCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
      <p className="text-gray-500">{message}</p>
      <p className="text-sm text-gray-400 mt-2">Please try uploading your PDF again.</p>
    </div>
  )
}
