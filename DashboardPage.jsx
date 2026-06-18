import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import {
  Upload, BookOpen, Users, FileText, MessageSquare, Mic,
  Clock, TrendingUp, Plus, ArrowRight, Loader2, AlertCircle
} from 'lucide-react'
import { dashboardApi } from '../services/api'
import useAuthStore from '../store/authStore'
import {
  timeAgo, formatBytes, getStatusColor, getStatusLabel
} from '../utils/helpers'

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()

  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardApi.get().then((r) => r.data),
    refetchInterval: 15000,
  })

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 size={32} className="animate-spin text-indigo-500" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <AlertCircle size={40} className="text-red-400 mx-auto mb-3" />
          <p className="text-gray-600">Failed to load dashboard</p>
        </div>
      </div>
    )
  }

  const { stats, recent_uploads, recent_chat_sessions } = data

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {greeting()}, {user?.full_name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-500 mt-1">Here's your knowledge base overview.</p>
        </div>
        <Link to="/upload" className="btn-primary">
          <Plus size={18} />
          New Upload
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <StatCard icon={Upload}       label="Total Uploads"   value={stats.total_uploads}       color="bg-indigo-500" />
        <StatCard icon={BookOpen}     label="Lectures"        value={stats.total_lectures}       color="bg-purple-500" />
        <StatCard icon={Users}        label="Meetings"        value={stats.total_meetings}       color="bg-blue-500"   />
        <StatCard icon={FileText}     label="Transcripts"     value={stats.total_transcripts}    color="bg-teal-500"   />
        <StatCard icon={MessageSquare} label="Chat Sessions"  value={stats.total_chat_sessions}  color="bg-orange-500" />
        <StatCard icon={Mic}          label="Messages"        value={stats.total_messages}       color="bg-pink-500"   />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Uploads */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-gray-900 text-lg">Recent Uploads</h2>
            <Link to="/history" className="text-sm text-indigo-600 font-medium hover:underline flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {recent_uploads.length === 0 ? (
            <div className="text-center py-10">
              <Upload size={36} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No uploads yet</p>
              <p className="text-sm text-gray-400 mt-1">Upload your first lecture or meeting recording</p>
              <Link to="/upload" className="btn-primary inline-flex mt-4 text-sm py-2">
                <Plus size={16} /> Upload Now
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recent_uploads.map((upload) => (
                <button
                  key={upload.id}
                  onClick={() => navigate(`/workspace/${upload.id}`)}
                  className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left group"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    upload.upload_type === 'lecture' ? 'bg-purple-100' : 'bg-blue-100'
                  }`}>
                    {upload.upload_type === 'lecture'
                      ? <BookOpen size={18} className="text-purple-600" />
                      : <Users size={18} className="text-blue-600" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
                      {upload.title}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {upload.upload_type === 'lecture' ? 'Lecture' : 'Meeting'} · {timeAgo(upload.created_at)}
                    </p>
                  </div>
                  <span className={getStatusColor(upload.status)}>
                    {getStatusLabel(upload.status)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="card">
            <h2 className="font-bold text-gray-900 text-lg mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <Link to="/upload" state={{ type: 'lecture' }}
                className="flex items-center gap-3 p-3 rounded-xl bg-purple-50 hover:bg-purple-100 transition-colors">
                <BookOpen size={18} className="text-purple-600" />
                <span className="text-sm font-semibold text-purple-700">Upload Lecture</span>
              </Link>
              <Link to="/upload" state={{ type: 'meeting' }}
                className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors">
                <Users size={18} className="text-blue-600" />
                <span className="text-sm font-semibold text-blue-700">Upload Meeting</span>
              </Link>
              <Link to="/history"
                className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <Clock size={18} className="text-gray-600" />
                <span className="text-sm font-semibold text-gray-700">View History</span>
              </Link>
            </div>
          </div>

          {/* Recent Chats */}
          <div className="card">
            <h2 className="font-bold text-gray-900 text-lg mb-4">Recent Chats</h2>
            {recent_chat_sessions.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No chats yet</p>
            ) : (
              <div className="space-y-3">
                {recent_chat_sessions.map((s) => (
                  <div key={s.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <MessageSquare size={14} className="text-orange-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {s.title || 'Chat session'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {s.message_count} messages · {timeAgo(s.updated_at || s.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
