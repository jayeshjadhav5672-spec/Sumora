import { useContext } from 'react'
import { FileText, Brain, Shield, Zap } from 'lucide-react'
import { ThemeContext } from '../App'

export default function AboutPage() {
  const { darkMode } = useContext(ThemeContext)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className={`text-4xl font-bold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
          About <span className="gradient-text">SmartPDF</span>
        </h1>
        <p className={`text-lg ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Your AI-powered study companion for understanding documents faster
        </p>
      </div>

      <div className={`rounded-2xl p-8 mb-8 border ${
        darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
      }`}>
        <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
          What is SmartPDF?
        </h2>
        <p className={`leading-relaxed ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          SmartPDF is an AI-powered tool that helps students, researchers, and professionals
          quickly understand PDF documents. Upload any PDF and get instant summaries,
          ask questions about the content, generate practice MCQs, and extract key points —
          all powered by Anthropic's Claude AI.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {[
          { icon: Brain, title: 'AI-Powered', desc: "Built on Anthropic's Claude AI for accurate, nuanced understanding of your documents." },
          { icon: Shield, title: 'Privacy First', desc: 'Your documents are processed in-memory and never stored permanently on our servers.' },
          { icon: Zap, title: 'Lightning Fast', desc: 'Get comprehensive analysis of your document in seconds, not minutes.' },
          { icon: FileText, title: 'PDF Support', desc: 'Upload any PDF up to 10MB and get instant AI-powered analysis and insights.' },
        ].map((item, i) => (
          <div
            key={i}
            className={`p-6 rounded-2xl border ${
              darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
            }`}
          >
            <item.icon className="w-8 h-8 text-blue-500 mb-3" />
            <h3 className={`text-lg font-semibold mb-2 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
              {item.title}
            </h3>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
