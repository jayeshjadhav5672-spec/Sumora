import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { Upload, Brain, MessageSquare, ListChecks, Sparkles, ArrowRight, FileText, Zap } from 'lucide-react'
import { ThemeContext } from '../App'

const features = [
  {
    icon: Brain,
    title: 'AI Summaries',
    description: 'Get instant paragraph and bullet-point summaries powered by Claude AI.',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: MessageSquare,
    title: 'Smart Chatbot',
    description: 'Ask questions about your PDF and get accurate answers from the document.',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: ListChecks,
    title: 'Auto MCQs',
    description: 'Generate multiple-choice questions to test your understanding.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: Sparkles,
    title: 'Key Points',
    description: 'Extract keywords, definitions, and important sentences automatically.',
    color: 'from-emerald-500 to-teal-500',
  },
]

export default function HomePage() {
  const { darkMode } = useContext(ThemeContext)

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-purple-500/10 blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8 text-sm font-medium border bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/20 text-blue-500">
            <Zap className="w-4 h-4" />
            Powered by Claude AI
          </div>

          {/* Title */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6">
            <span className="gradient-text">SmartPDF</span>
            <br />
            <span className={darkMode ? 'text-gray-200' : 'text-gray-800'}>
              AI Study Companion
            </span>
          </h1>

          {/* Tagline */}
          <p className={`text-xl sm:text-2xl max-w-2xl mx-auto mb-10 leading-relaxed ${
            darkMode ? 'text-gray-400' : 'text-gray-600'
          }`}>
            Upload any PDF and instantly get summaries, chat with your document,
            generate practice questions, and extract key insights.
          </p>

          {/* CTA Button */}
          <Link
            to="/upload"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-xl text-lg font-semibold text-white bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 transform hover:scale-105"
          >
            <Upload className="w-5 h-5" />
            Get Started
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className={`text-3xl font-bold text-center mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
          Everything you need to study smarter
        </h2>
        <p className={`text-center mb-16 text-lg ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Powerful AI tools to help you understand any document
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <div
              key={i}
              className={`group relative p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                darkMode
                  ? 'bg-gray-900/50 border-gray-800 hover:border-gray-700'
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-gray-200/50'
              }`}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              {/* Icon */}
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>

              <h3 className={`text-lg font-semibold mb-2 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                {feature.title}
              </h3>
              <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className={`border-t ${darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className={`text-3xl font-bold text-center mb-16 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
            How it works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Upload PDF', desc: 'Drag and drop or click to upload your PDF document.', icon: Upload },
              { step: '02', title: 'AI Analyzes', desc: 'Our AI reads and understands your entire document.', icon: Brain },
              { step: '03', title: 'Get Insights', desc: 'Explore summaries, chat, MCQs, and key points.', icon: FileText },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 ${
                  darkMode ? 'bg-gray-800' : 'bg-gray-100'
                }`}>
                  <item.icon className="w-7 h-7 text-blue-500" />
                </div>
                <div className="text-sm font-bold text-blue-500 mb-2">STEP {item.step}</div>
                <h3 className={`text-xl font-semibold mb-2 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                  {item.title}
                </h3>
                <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
