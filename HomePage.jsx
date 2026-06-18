import { Link } from 'react-router-dom'
import { Brain, Mic, FileText, MessageSquare, ArrowRight, Zap, Shield, Globe } from 'lucide-react'

const FEATURES = [
  {
    icon: Mic,
    title: 'Automatic Transcription',
    desc: 'Upload audio or video. Whisper AI transcribes lectures and meetings accurately, supporting English, Hindi, and auto-detection.',
  },
  {
    icon: Brain,
    title: 'Smart AI Analysis',
    desc: 'Get lecture notes, key concepts, definitions, summaries and study guides—or meeting minutes, action items, and key decisions.',
  },
  {
    icon: MessageSquare,
    title: 'RAG-Powered Chat',
    desc: 'Ask any question about your content. Retrieval-Augmented Generation finds accurate answers directly from your transcripts.',
  },
  {
    icon: Shield,
    title: 'Private Knowledge Base',
    desc: 'Every user has a fully isolated personal knowledge base. Your data is never shared with other users.',
  },
  {
    icon: Globe,
    title: 'Multi-Language Support',
    desc: 'Works with English and Hindi recordings. Auto-detect mode identifies the language automatically.',
  },
  {
    icon: Zap,
    title: 'Complete History',
    desc: 'All your lectures, meetings, notes, and conversations persist. Search, filter, and revisit any time.',
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
              <Brain size={20} className="text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">Knowledge Hub</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm py-2 px-4">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 py-24 text-center bg-gradient-to-b from-indigo-50 to-white">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
            <Zap size={14} />
            Powered by OpenAI Whisper + GPT-4
          </div>
          <h1 className="text-5xl font-extrabold text-gray-900 leading-tight mb-6">
            Turn Lectures & Meetings
            <br />
            <span className="text-indigo-600">Into Actionable Knowledge</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10 leading-relaxed">
            Upload any audio or video. Get transcripts, AI-generated notes, meeting minutes,
            and a personal assistant that answers questions directly from your content.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/register" className="btn-primary text-base px-8 py-3.5">
              Start for Free
              <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary text-base px-8 py-3.5">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-3">
            Everything you need
          </h2>
          <p className="text-gray-500 text-center mb-12 text-lg">
            From raw audio to organized knowledge—all in one place.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card hover:shadow-md transition-shadow">
                <div className="w-11 h-11 bg-indigo-50 rounded-xl flex items-center justify-center mb-4">
                  <Icon size={22} className="text-indigo-600" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 bg-indigo-600">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to get started?</h2>
          <p className="text-indigo-100 mb-8 text-lg">
            Create your free account and upload your first recording.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-indigo-600 font-bold px-8 py-3.5 rounded-xl hover:bg-indigo-50 transition-colors text-base"
          >
            Create Free Account
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 px-6 py-8">
        <div className="max-w-6xl mx-auto text-center text-sm text-gray-400">
          © {new Date().getFullYear()} Knowledge Hub — AI-Powered Lecture & Meeting Intelligence
        </div>
      </footer>
    </div>
  )
}
