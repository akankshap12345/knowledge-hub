import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, User, Building2, Briefcase, Globe, Lock, Save, CheckCircle } from 'lucide-react'
import { authApi } from '../services/api'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'
import { formatDateTime, getErrorMessage, LANGUAGE_OPTIONS } from '../utils/helpers'

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const queryClient = useQueryClient()
  const [pwdForm, setPwdForm] = useState({ old: '', new: '', confirm: '' })
  const [pwdLoading, setPwdLoading] = useState(false)

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => authApi.me().then((r) => r.data),
  })

  const [form, setForm] = useState({
    bio: profile?.profile?.bio || '',
    organization: profile?.profile?.organization || '',
    role: profile?.profile?.role || '',
    preferred_language: profile?.profile?.preferred_language || 'auto',
  })

  // Sync form when profile loads
  useState(() => {
    if (profile?.profile) {
      setForm({
        bio: profile.profile.bio || '',
        organization: profile.profile.organization || '',
        role: profile.profile.role || '',
        preferred_language: profile.profile.preferred_language || 'auto',
      })
    }
  }, [profile])

  const updateMutation = useMutation({
    mutationFn: (data) => authApi.updateProfile(data),
    onSuccess: () => {
      toast.success('Profile updated')
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  async function handlePasswordChange(e) {
    e.preventDefault()
    if (pwdForm.new !== pwdForm.confirm) {
      toast.error('New passwords do not match')
      return
    }
    if (pwdForm.new.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    setPwdLoading(true)
    try {
      await authApi.changePassword(pwdForm.old, pwdForm.new)
      toast.success('Password changed successfully')
      setPwdForm({ old: '', new: '', confirm: '' })
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setPwdLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 size={28} className="animate-spin text-indigo-400" />
      </div>
    )
  }

  const initials = user?.full_name
    ?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Profile Settings</h1>

      {/* Avatar + basic info */}
      <div className="card mb-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-700 text-xl font-bold flex-shrink-0">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{user?.full_name}</h2>
            <p className="text-gray-500">{user?.email}</p>
            <p className="text-xs text-gray-400 mt-0.5">
              Member since {formatDateTime(user?.created_at)}
            </p>
          </div>
        </div>
      </div>

      {/* Profile form */}
      <div className="card mb-6">
        <h2 className="font-bold text-gray-900 mb-5">About</h2>
        <div className="space-y-4">
          <div>
            <label className="label">
              <Building2 size={14} className="inline mr-1" /> Organization
            </label>
            <input
              type="text"
              className="input"
              placeholder="Your company or institution"
              value={form.organization}
              onChange={(e) => setForm({ ...form, organization: e.target.value })}
            />
          </div>
          <div>
            <label className="label">
              <Briefcase size={14} className="inline mr-1" /> Role / Title
            </label>
            <input
              type="text"
              className="input"
              placeholder="e.g. Student, Engineer, Researcher"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Bio</label>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="Tell us a bit about yourself"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>
          <div>
            <label className="label">
              <Globe size={14} className="inline mr-1" /> Preferred Language
            </label>
            <select
              className="input"
              value={form.preferred_language}
              onChange={(e) => setForm({ ...form, preferred_language: e.target.value })}
            >
              {LANGUAGE_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => updateMutation.mutate(form)}
            className="btn-primary"
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending
              ? <Loader2 size={16} className="animate-spin" />
              : <Save size={16} />
            }
            Save Changes
          </button>
        </div>
      </div>

      {/* Change password */}
      <div className="card">
        <h2 className="font-bold text-gray-900 mb-5">
          <Lock size={16} className="inline mr-2" />Change Password
        </h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input
              type="password"
              className="input"
              value={pwdForm.old}
              onChange={(e) => setPwdForm({ ...pwdForm, old: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">New Password</label>
            <input
              type="password"
              className="input"
              placeholder="Min. 8 characters"
              value={pwdForm.new}
              onChange={(e) => setPwdForm({ ...pwdForm, new: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input
              type="password"
              className="input"
              value={pwdForm.confirm}
              onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={pwdLoading}>
            {pwdLoading
              ? <Loader2 size={16} className="animate-spin" />
              : <CheckCircle size={16} />
            }
            Change Password
          </button>
        </form>
      </div>
    </div>
  )
}
