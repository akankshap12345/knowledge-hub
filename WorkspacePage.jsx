import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Loader2, AlertCircle, ArrowLeft, BookOpen, Users,
  Calendar, HardDrive, Globe, Trash2
} from 'lucide-react'
import { uploadsApi } from '../services/api'
import LectureWorkspace from '../components/workspace/LectureWorkspace'
import MeetingWorkspace from '../components/workspace/MeetingWorkspace'
import ChatPanel from '../components/chat/ChatPanel'
import ProcessingStatus from '../components/common/ProcessingStatus'
import { formatBytes, formatDateTime, getStatusColor, getStatusLabel } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function WorkspacePage() {
  const { uploadId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: upload, isLoading, error } = useQuery({
    queryKey: ['upload', Number(uploadId)],
    queryFn: () => uploadsApi.get(uploadId).then((r) => r.data),
    refetchInterval: (data) => {
      if (!data) return 5000
      return data.status === 'pending' || data.status === 'processing' ? 6000 : false
    },
  })

  async function handleDelete() {
    if (!confirm('Delete this upload and all associated data? This cannot be undone.')) return
    try {
      await uploadsApi.delete(uploadId)
      toast.success('Upload deleted')
      navigate('/history')
    } catch {
      toast.error('Failed to delete upload')
    }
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
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <AlertCircle size={40} className="text-red-400" />
        <p className="text-gray-600">Upload not found or access denied.</p>
        <button onClick={() => navigate(-1)} className="btn-secondary text-sm">
          <ArrowLeft size={16} /> Go back
        </button>
      </div>
    )
  }

  const isLecture = upload.upload_type === 'lecture'
  const TypeIcon = isLecture ? BookOpen : Users
  const typeColor = isLecture ? 'text-purple-600' : 'text-blue-600'
  const typeBg = isLecture ? 'bg-purple-100' : 'bg-blue-100'

  return (
    <div className="flex flex-col h-screen">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4 flex-shrink-0">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>

        <div className={`w-9 h-9 rounded-xl ${typeBg} flex items-center justify-center flex-shrink-0`}>
          <TypeIcon size={18} className={typeColor} />
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="font-bold text-gray-900 truncate">{upload.title}</h1>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Calendar size={11} />{formatDateTime(upload.created_at)}
            </span>
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <HardDrive size={11} />{formatBytes(upload.file_size)}
            </span>
            {upload.detected_language && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Globe size={11} />{upload.detected_language.toUpperCase()}
              </span>
            )}
          </div>
        </div>

        <span className={getStatusColor(upload.status)}>
          {getStatusLabel(upload.status)}
        </span>

        <button
          onClick={handleDelete}
          className="text-gray-300 hover:text-red-500 transition-colors ml-2"
          title="Delete upload"
        >
          <Trash2 size={18} />
        </button>
      </div>

      {/* Processing banner */}
      {(upload.status === 'pending' || upload.status === 'processing' || upload.status === 'failed') && (
        <div className="px-6 pt-4 flex-shrink-0">
          <ProcessingStatus
            uploadId={upload.id}
            status={upload.status}
            errorMessage={upload.error_message}
            onComplete={() => queryClient.invalidateQueries({ queryKey: ['upload', upload.id] })}
          />
        </div>
      )}

      {/* Main content split: workspace | chat */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: workspace content */}
        <div className="flex-1 overflow-hidden border-r border-gray-100">
          {isLecture ? (
            <LectureWorkspace
              transcript={upload.transcript}
              notes={upload.lecture_notes}
            />
          ) : (
            <MeetingWorkspace
              transcript={upload.transcript}
              minutes={upload.meeting_minutes}
            />
          )}
        </div>

        {/* Right: RAG chat (fixed width) */}
        <div className="w-96 flex-shrink-0 flex flex-col overflow-hidden bg-white">
          <ChatPanel
            uploadId={upload.id}
            uploadType={upload.upload_type}
            status={upload.status}
          />
        </div>
      </div>
    </div>
  )
}
