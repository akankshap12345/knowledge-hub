import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  BookOpen, Users, Search, Filter, Loader2,
  FileText, MessageSquare, Clock, HardDrive,
  Globe, ChevronRight, Trash2, AlertCircle
} from 'lucide-react'
import { historyApi, uploadsApi } from '../services/api'
import {
  formatBytes, formatDateTime, getStatusColor,
  getStatusLabel, timeAgo
} from '../utils/helpers'
import toast from 'react-hot-toast'

const TYPE_TABS = [
  { key: 'lecture', label: 'Lectures', icon: BookOpen },
  { key: 'meeting', label: 'Meetings', icon: Users },
]

function UploadCard({ upload, onDelete, onClick }) {
  const isLecture = upload.upload_type === 'lecture'
  return (
    <div
      className="card hover:shadow-md transition-all cursor-pointer group"
      onClick={onClick}
    >
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
          isLecture ? 'bg-purple-100' : 'bg-blue-100'
        }`}>
          {isLecture
            ? <BookOpen size={18} className="text-purple-600" />
            : <Users size={18} className="text-blue-600" />
          }
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
              {upload.title}
            </h3>
            <span className={`${getStatusColor(upload.status)} flex-shrink-0`}>
              {getStatusLabel(upload.status)}
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-2">
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Clock size={11} />{formatDateTime(upload.created_at)}
            </span>
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <HardDrive size={11} />{formatBytes(upload.file_size)}
            </span>
            <span className="text-xs text-gray-400">.{upload.file_extension}</span>
            {upload.detected_language && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Globe size={11} />{upload.detected_language.toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 mt-2">
            {upload.transcript && (
              <span className="badge badge-green flex items-center gap-1">
                <FileText size={10} /> Transcript
              </span>
            )}
            {(upload.lecture_notes || upload.meeting_minutes) && (
              <span className="badge badge-blue flex items-center gap-1">
                <MessageSquare size={10} /> AI Notes
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(upload.id) }}
            className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg hover:bg-red-50 transition-all"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
          <ChevronRight size={16} className="text-gray-300 group-hover:text-indigo-400 transition-colors" />
        </div>
      </div>

      {upload.status === 'failed' && upload.error_message && (
        <div className="mt-3 flex items-center gap-2 text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">
          <AlertCircle size={13} />
          {upload.error_message}
        </div>
      )}
    </div>
  )
}

export default function HistoryPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const defaultType = params.get('type') || 'lecture'

  const [activeType, setActiveType] = useState(defaultType)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => { setPage(1) }, [debouncedSearch, activeType])

  const fetcher = activeType === 'lecture' ? historyApi.lectures : historyApi.meetings

  const { data: uploads = [], isLoading, refetch } = useQuery({
    queryKey: ['history', activeType, debouncedSearch, page],
    queryFn: () => fetcher({ search: debouncedSearch || undefined, page, page_size: 20 }).then((r) => r.data),
  })

  async function handleDelete(id) {
    if (!confirm('Delete this upload and all associated data?')) return
    try {
      await uploadsApi.delete(id)
      toast.success('Deleted')
      refetch()
    } catch {
      toast.error('Failed to delete')
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">History</h1>
        <p className="text-gray-500 mt-1">All your uploads, transcripts, and AI-generated notes.</p>
      </div>

      {/* Type tabs */}
      <div className="flex gap-2 mb-5">
        {TYPE_TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveType(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeType === key
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          className="input pl-10"
          placeholder={`Search ${activeType}s…`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={28} className="animate-spin text-indigo-400" />
        </div>
      ) : uploads.length === 0 ? (
        <div className="text-center py-16">
          {activeType === 'lecture'
            ? <BookOpen size={40} className="text-gray-200 mx-auto mb-3" />
            : <Users size={40} className="text-gray-200 mx-auto mb-3" />
          }
          <p className="text-gray-500 font-medium">
            {debouncedSearch ? 'No results found' : `No ${activeType}s uploaded yet`}
          </p>
          {!debouncedSearch && (
            <button
              onClick={() => navigate('/upload', { state: { type: activeType } })}
              className="btn-primary inline-flex mt-4 text-sm py-2"
            >
              Upload your first {activeType}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {uploads.map((upload) => (
            <UploadCard
              key={upload.id}
              upload={upload}
              onDelete={handleDelete}
              onClick={() => navigate(`/workspace/${upload.id}`)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {uploads.length === 20 && (
        <div className="flex justify-center gap-3 mt-8">
          <button
            className="btn-secondary text-sm py-2"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <span className="flex items-center text-sm text-gray-500 px-3">Page {page}</span>
          <button
            className="btn-secondary text-sm py-2"
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
