import { useState, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import {
  Upload, FileAudio, FileVideo, BookOpen, Users,
  Globe, CheckCircle, Loader2, X, AlertCircle
} from 'lucide-react'
import { uploadsApi } from '../services/api'
import toast from 'react-hot-toast'
import { formatBytes, getErrorMessage, LANGUAGE_OPTIONS } from '../utils/helpers'

const ACCEPTED = {
  'audio/mpeg': ['.mp3'],
  'audio/wav': ['.wav'],
  'audio/mp4': ['.m4a'],
  'video/mp4': ['.mp4'],
  'video/x-msvideo': ['.avi'],
  'video/quicktime': ['.mov'],
}

const MAX_SIZE = 500 * 1024 * 1024 // 500 MB

function FileIcon({ ext }) {
  const audio = ['mp3', 'wav', 'm4a']
  return audio.includes(ext?.toLowerCase())
    ? <FileAudio size={32} className="text-indigo-500" />
    : <FileVideo size={32} className="text-purple-500" />
}

export default function UploadPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const defaultType = location.state?.type || 'lecture'

  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [uploadType, setUploadType] = useState(defaultType)
  const [language, setLanguage] = useState('auto')
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)

  const onDrop = useCallback((accepted, rejected) => {
    setError(null)
    if (rejected.length > 0) {
      const reason = rejected[0].errors[0]?.message || 'Invalid file'
      setError(reason)
      return
    }
    const f = accepted[0]
    setFile(f)
    if (!title) {
      setTitle(f.name.replace(/\.[^/.]+$/, ''))
    }
  }, [title])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxSize: MAX_SIZE,
    maxFiles: 1,
  })

  async function handleSubmit(e) {
    e.preventDefault()
    if (!file) { toast.error('Please select a file'); return }
    if (!title.trim()) { toast.error('Please enter a title'); return }

    const fd = new FormData()
    fd.append('file', file)
    fd.append('title', title.trim())
    fd.append('upload_type', uploadType)
    fd.append('language_choice', language)

    setUploading(true)
    setProgress(0)
    setError(null)

    try {
      const { data } = await uploadsApi.upload(fd, (evt) => {
        if (evt.total) setProgress(Math.round((evt.loaded / evt.total) * 100))
      })
      toast.success('Upload successful! Processing has started.')
      navigate(`/workspace/${data.id}`)
    } catch (err) {
      const msg = getErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setUploading(false)
    }
  }

  const ext = file?.name?.split('.').pop()

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">New Upload</h1>
        <p className="text-gray-500 mt-1">Upload an audio or video file to generate AI-powered notes and transcripts.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Type selector */}
        <div className="card p-5">
          <p className="label mb-3">Upload Type</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'lecture', icon: BookOpen, label: 'Lecture', desc: 'Academic or educational content', color: 'purple' },
              { value: 'meeting', icon: Users, label: 'Meeting', desc: 'Team or business meeting', color: 'blue' },
            ].map(({ value, icon: Icon, label, desc, color }) => (
              <button
                key={value}
                type="button"
                onClick={() => setUploadType(value)}
                className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                  uploadType === value
                    ? color === 'purple'
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Icon size={20} className={uploadType === value
                  ? color === 'purple' ? 'text-purple-600' : 'text-blue-600'
                  : 'text-gray-400'
                } />
                <div>
                  <p className={`font-semibold text-sm ${uploadType === value ? 'text-gray-900' : 'text-gray-600'}`}>{label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Drop zone */}
        <div className="card p-5">
          <p className="label mb-3">File</p>
          {!file ? (
            <div
              {...getRootProps()}
              className={`upload-drop-zone border-2 border-dashed rounded-xl p-10 text-center cursor-pointer ${
                isDragActive ? 'border-indigo-400 bg-indigo-50 drag-active' : 'border-gray-200'
              }`}
            >
              <input {...getInputProps()} />
              <Upload size={36} className="text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">
                {isDragActive ? 'Drop your file here' : 'Drag & drop your file here'}
              </p>
              <p className="text-sm text-gray-400 mt-1">or click to browse</p>
              <p className="text-xs text-gray-400 mt-3">
                Supports MP3, WAV, M4A, MP4, AVI, MOV · Max 500 MB
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
              <FileIcon ext={ext} />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{file.name}</p>
                <p className="text-sm text-gray-500">{formatBytes(file.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => { setFile(null); setProgress(0) }}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          )}
          {error && (
            <div className="flex items-center gap-2 mt-3 p-3 bg-red-50 rounded-lg text-red-600 text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
        </div>

        {/* Title */}
        <div className="card p-5">
          <label className="label">Title</label>
          <input
            type="text"
            className="input"
            placeholder={uploadType === 'lecture' ? 'e.g. Data Structures – Lecture 5' : 'e.g. Sprint Planning – June 2025'}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* Language */}
        <div className="card p-5">
          <label className="label">
            <span className="flex items-center gap-2"><Globe size={16} /> Language</span>
          </label>
          <div className="grid grid-cols-3 gap-3 mt-1">
            {LANGUAGE_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setLanguage(value)}
                className={`py-2.5 px-3 rounded-xl border-2 text-sm font-medium transition-all ${
                  language === value
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Progress bar */}
        {uploading && (
          <div className="card p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">Uploading…</span>
              <span className="text-sm font-bold text-indigo-600">{progress}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Please wait — do not close this tab
            </p>
          </div>
        )}

        <button
          type="submit"
          className="btn-primary w-full py-3.5 text-base"
          disabled={uploading || !file}
        >
          {uploading
            ? <><Loader2 size={20} className="animate-spin" /> Uploading…</>
            : <><Upload size={20} /> Upload & Process</>
          }
        </button>
      </form>
    </div>
  )
}
