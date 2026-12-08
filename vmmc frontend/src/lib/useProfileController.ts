import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FocusEvent, PointerEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Clock, Lock, Shield } from 'lucide-react'
import { logout, getRole, getPreciseRole } from '@/lib/auth'
import { api, ApiError, ApiConnectionError } from '@/lib/api'
import type {
  ActivityLogEntry,
  AdminPrivacyView,
  AdminView,
  DeviceEntry,
  LoginHistoryEntry,
  MobileModalKey,
  PerformanceStats,
  PrivacyView,
} from '@/lib/profile-types'

function apiErrorMessage(err: unknown, fallback: string) {
  if (err instanceof ApiError) return err.message || fallback
  if (err instanceof ApiConnectionError) return 'Connection is slow — please try again.'
  return fallback
}

export function formatProfileRelativeTime(iso: string | null) {
  if (!iso) return 'Unknown'
  const date = new Date(iso)
  const isToday = date.toDateString() === new Date().toDateString()
  const timePart = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  if (isToday) return `Today, ${timePart}`
  return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}, ${timePart}`
}

export function useProfileController() {
  const router = useRouter()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [originalEmail, setOriginalEmail] = useState('')
  const [emailCode, setEmailCode] = useState('')
  const [emailChangePending, setEmailChangePending] = useState(false)
  const [phone, setPhone] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [activeModal, setActiveModal] = useState<MobileModalKey | null>(null)
  const [privacyView, setPrivacyView] = useState<PrivacyView>('list')
  const [role, setRole] = useState<'staff' | 'admin'>('staff')
  const [adminView, setAdminView] = useState<AdminView | null>(null)
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([])
  const [loginHistoryEntries, setLoginHistoryEntries] = useState<LoginHistoryEntry[]>([])
  const [devices, setDevices] = useState<DeviceEntry[]>([])
  const [performanceStats, setPerformanceStats] = useState<PerformanceStats>({ reviews: 0, approvals: 0, approvalRate: 0 })
  const [signatureImage, setSignatureImage] = useState<string | null>(null)
  const [signatureSaving, setSignatureSaving] = useState(false)
  const [signatureError, setSignatureError] = useState('')
  const [drawMode, setDrawMode] = useState(false)
  const [hasDrawn, setHasDrawn] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawingRef = useRef(false)
  const signatureFileRef = useRef<HTMLInputElement>(null)
  const [adminPrivacyView, setAdminPrivacyView] = useState<AdminPrivacyView>('list')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwAttempted, setPwAttempted] = useState(false)
  const [pwSaved, setPwSaved] = useState(false)
  const [pwServerError, setPwServerError] = useState('')
  const [passwordChangedLabel, setPasswordChangedLabel] = useState('Manage your account password')
  const [currentPin, setCurrentPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [pinAttempted, setPinAttempted] = useState(false)
  const [pinSaved, setPinSaved] = useState(false)
  const [pinServerError, setPinServerError] = useState('')
  const [dataToggles, setDataToggles] = useState({
    encryptRecords: true,
    shareAnalytics: false,
    telemetryLogging: true,
  })

  useEffect(() => {
    setRole(getRole())
  }, [])

  useEffect(() => {
    api.get<{ fullName: string; email: string; phone: string | null; jobTitle: string | null; employeeId: string; birthDate: string }>('/me/profile')
      .then((data) => {
        setDisplayName(data.fullName)
        setEmail(data.email)
        setOriginalEmail(data.email)
        setPhone(data.phone ?? '')
        setJobTitle(data.jobTitle ?? '')
        setEmployeeId(data.employeeId)
        setBirthDate(data.birthDate)
      })
      .catch(() => setSaveError('Could not load your profile. Please try again.'))
    api.get<ActivityLogEntry[]>('/me/activity-logs/recent').then(setActivityLogs).catch(() => setSaveError('Could not load activity logs.'))
    api.get<LoginHistoryEntry[]>('/me/login-history').then(setLoginHistoryEntries).catch(() => setSaveError('Could not load login history.'))
    api.get<DeviceEntry[]>('/me/devices').then(setDevices).catch(() => setSaveError('Could not load registered devices.'))
    api.get<Partial<typeof dataToggles>>('/me/privacy-settings')
      .then((settings) => setDataToggles((prev) => ({ ...prev, ...settings })))
      .catch(() => setSaveError('Could not load privacy settings.'))
  }, [])

  useEffect(() => {
    if (role !== 'admin') return
    api.get<PerformanceStats>('/me/performance-stats').then(setPerformanceStats).catch(() => setSaveError('Could not load performance statistics.'))
  }, [role])

  useEffect(() => {
    if (role !== 'admin') return
    let cancelled = false
    api
      .get<{ id: string; imageUrl: string | null } | null>('/me/signature')
      .then((data) => { if (!cancelled && data) setSignatureImage(data.imageUrl) })
      .catch(() => setSignatureError('Could not load your signature.'))
    return () => { cancelled = true }
  }, [role])

  const saveSignatureImage = async (dataUrl: string) => {
    setSignatureSaving(true)
    setSignatureError('')
    try {
      const saved = await api.post<{ id: string; imageUrl: string | null }>('/me/signature', { imageDataUrl: dataUrl })
      setSignatureImage(saved.imageUrl ?? dataUrl)
    } catch (err) {
      setSignatureError(apiErrorMessage(err, 'Could not save signature. Please try again.'))
    } finally {
      setSignatureSaving(false)
    }
  }

  const adminStats = [
    { label: 'Reviews', value: String(performanceStats.reviews), color: '#1f3151' },
    { label: 'Approvals', value: String(performanceStats.approvals), color: '#008d46' },
    { label: 'Approval Rate', value: `${performanceStats.approvalRate}%`, color: '#008d46' },
  ]

  const loadAllActivityLogs = () => api.get<ActivityLogEntry[]>('/me/activity-logs')

  const adminPrivacyRows: { icon: typeof Clock; color: string; bg: string; label: string; subtitle: string; view: AdminPrivacyView | null }[] = [
    { icon: Lock, color: '#4299e1', bg: '#ebf8ff', label: 'Change Password', subtitle: passwordChangedLabel, view: 'password' },
    { icon: Shield, color: '#38a169', bg: '#f0fff4', label: 'Two-Factor Authentication', subtitle: 'Required at every sign-in with an emailed code.', view: null },
    { icon: Clock, color: '#dd8b3a', bg: '#fffaf0', label: 'Login History', subtitle: loginHistoryEntries[0] ? `Last active ${formatProfileRelativeTime(loginHistoryEntries[0].time)}` : 'View recent sign-ins', view: 'history' },
  ]

  const handleLogout = () => { logout(); router.push('/login') }

  const handleSave = async () => {
    setSaveError('')
    try {
      const preciseRole = getPreciseRole()
      if (email !== originalEmail && (preciseRole === 'ADMIN' || preciseRole === 'UNIT_HEAD')) {
        if (!emailChangePending) {
          await api.post('/me/profile/email/request', { newEmail: email })
          setEmailChangePending(true)
          setSaveError('Enter the 6-digit confirmation code sent to the new email address.')
          return
        }
        if (!emailCode) {
          setSaveError('Enter the 6-digit confirmation code.')
          return
        }
        await api.post<{ email: string }>('/me/profile/email/confirm', { code: emailCode })
        setOriginalEmail(email)
        setEmailChangePending(false)
        setEmailCode('')
        setSaved(true)
        await api.patch('/me/profile', { fullName: displayName, phone })
        return
      }
      await api.patch('/me/profile', {
        fullName: displayName,
        ...(preciseRole === 'STAFF' ? { email } : {}),
        phone,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2200)
    } catch (err) {
      setSaveError(apiErrorMessage(err, 'Could not save changes. Please try again.'))
    }
  }

  const closeModal = () => { setActiveModal(null); setPrivacyView('list') }

  let pinErrorMessage = ''
  if (!newPin || !confirmPin) pinErrorMessage = '*Please fill in all fields.'
  else if (newPin.length < 4) pinErrorMessage = '*PIN must be at least 4 digits.'
  else if (newPin !== confirmPin) pinErrorMessage = '*New PIN does not match.'

  const handlePinInput = (setter: (value: string) => void) => (raw: string) => setter(raw.replace(/\D/g, '').slice(0, 6))

  const handleUpdatePin = async () => {
    setPinAttempted(true)
    setPinServerError('')
    if (pinErrorMessage) return
    try {
      await api.patch('/me/security/pin', { currentPin: currentPin || undefined, newPin })
      setPinSaved(true)
      setTimeout(() => {
        setPinSaved(false)
        setCurrentPin('')
        setNewPin('')
        setConfirmPin('')
        setPinAttempted(false)
        setPrivacyView('list')
      }, 1400)
    } catch (err) {
      setPinServerError(apiErrorMessage(err, 'Could not update PIN. Please try again.'))
    }
  }

  const removeDevice = async (id: string) => {
    setDevices((prev) => prev.filter((device) => device.id !== id))
    try {
      await api.delete(`/me/devices/${id}`)
      logout()
      router.push('/login')
    } catch {
      api.get<DeviceEntry[]>('/me/devices').then(setDevices).catch(() => setSaveError('Could not refresh registered devices.'))
    }
  }

  const toggleDataPrivacy = (key: keyof typeof dataToggles) => {
    setDataToggles((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      api.patch('/me/privacy-settings', { [key]: next[key] }).catch(() => setSaveError('Could not save privacy setting. Please try again.'))
      return next
    })
  }

  const inputStyle = { width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 14, fontFamily: 'Public Sans,sans-serif', color: '#1f3151', outline: 'none', transition: 'border-color 0.2s' }
  const focusInput = (event: FocusEvent<HTMLInputElement>) => { event.currentTarget.style.borderColor = '#008d46' }
  const blurInput = (event: FocusEvent<HTMLInputElement>) => { event.currentTarget.style.borderColor = '#e2e8f0' }

  const canvasPos = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }
  const startDraw = (event: PointerEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = true
    setHasDrawn(true)
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const { x, y } = canvasPos(event)
    ctx.beginPath()
    ctx.moveTo(x, y)
  }
  const drawStroke = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const { x, y } = canvasPos(event)
    ctx.strokeStyle = '#1f3151'
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.lineTo(x, y)
    ctx.stroke()
  }
  const endDraw = () => { isDrawingRef.current = false }

  const openDrawPad = () => {
    setDrawMode(true)
    setHasDrawn(false)
    requestAnimationFrame(() => {
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
    })
  }
  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
    setHasDrawn(false)
  }
  const saveDrawing = () => {
    const canvas = canvasRef.current
    if (!canvas || !hasDrawn) return
    setDrawMode(false)
    void saveSignatureImage(canvas.toDataURL('image/png'))
  }

  const handleSignatureFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') void saveSignatureImage(reader.result)
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const deleteSignature = async () => {
    setSignatureSaving(true)
    setSignatureError('')
    try {
      await api.delete('/me/signature')
      setSignatureImage(null)
    } catch (err) {
      setSignatureError(apiErrorMessage(err, 'Could not delete signature. Please try again.'))
    } finally {
      setSignatureSaving(false)
    }
  }

  let pwErrorMessage = ''
  if (!currentPassword || !newPassword || !confirmPassword) pwErrorMessage = '*Please fill in all fields.'
  else if (newPassword.length < 8) pwErrorMessage = '*Password must be at least 8 characters.'
  else if (newPassword !== confirmPassword) pwErrorMessage = '*New password does not match.'

  const handleUpdatePassword = async (onDone?: () => void) => {
    setPwAttempted(true)
    setPwServerError('')
    if (pwErrorMessage) return
    try {
      await api.patch('/me/security/password', { currentPassword, newPassword })
      setPwSaved(true)
      setTimeout(() => {
        setPwSaved(false)
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setPwAttempted(false)
        setPasswordChangedLabel('Last changed just now')
        if (onDone) onDone()
        else setAdminPrivacyView('list')
      }, 1400)
    } catch (err) {
      setPwServerError(apiErrorMessage(err, 'Could not update password. Please try again.'))
    }
  }

  const handleAdminBack = () => {
    if (adminView === 'privacy' && adminPrivacyView !== 'list') { setAdminPrivacyView('list'); return }
    if (adminView === 'signature' && drawMode) { setDrawMode(false); return }
    setAdminView(null)
    setAdminPrivacyView('list')
    setDrawMode(false)
  }

  const adminBackLabel = (adminView === 'privacy' && adminPrivacyView !== 'list') || (adminView === 'signature' && drawMode) ? 'Back' : 'Back to Profile'

  const handleAdminBackDesktop = () => {
    if (adminView === 'signature' && drawMode) { setDrawMode(false); return }
    setAdminView(null)
    setAdminPrivacyView('list')
    setDrawMode(false)
  }
  const adminBackLabelDesktop = adminView === 'signature' && drawMode ? 'Back' : 'Back to Profile'

  return {
    displayName, setDisplayName, email, setEmail, emailCode, setEmailCode, emailChangePending,
    phone, setPhone, jobTitle, employeeId, birthDate, saved, saveError, activeModal, setActiveModal,
    privacyView, setPrivacyView, role, adminView, setAdminView, activityLogs, loginHistoryEntries, devices,
    performanceStats, signatureImage, signatureSaving, signatureError, drawMode, hasDrawn, canvasRef,
    signatureFileRef, adminPrivacyView, setAdminPrivacyView, currentPassword, setCurrentPassword, newPassword,
    setNewPassword, confirmPassword, setConfirmPassword, pwAttempted, pwSaved, pwServerError,
    passwordChangedLabel, adminStats, adminPrivacyRows, currentPin,
    setCurrentPin, newPin, setNewPin, confirmPin, setConfirmPin, pinAttempted, pinSaved, pinServerError,
    dataToggles, handleLogout, handleSave, closeModal, pinErrorMessage, handlePinInput, handleUpdatePin,
    removeDevice, toggleDataPrivacy, loadAllActivityLogs, inputStyle, focusInput, blurInput, startDraw, drawStroke, endDraw,
    openDrawPad, clearCanvas, saveDrawing, handleSignatureFile, deleteSignature, pwErrorMessage,
    handleUpdatePassword, handleAdminBack, adminBackLabel, handleAdminBackDesktop, adminBackLabelDesktop,
  }
}

export type ProfileController = ReturnType<typeof useProfileController>
