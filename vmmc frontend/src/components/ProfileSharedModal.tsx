import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, Eye, Lock, Smartphone, X } from 'lucide-react'
import ActivityLogExportButton from '@/components/ActivityLogExportButton'
import ToggleSwitch from '@/components/ToggleSwitch'
import { formatLogTime } from '@/lib/format'
import { formatProfileRelativeTime as formatRelativeTime, type ProfileController } from '@/lib/useProfileController'
import { ACTIVITY_LOG_PREVIEW_LIMIT, type PrivacyView } from '@/lib/profile-types'

const mobilePrivacyRows: { icon: typeof Lock; label: string; view: PrivacyView }[] = [
  { icon: Lock, label: 'Change PIN', view: 'pin' },
  { icon: Smartphone, label: 'Manage Devices', view: 'devices' },
  { icon: Eye, label: 'Data Privacy Settings', view: 'data' },
]

const privacyViewTitle: Record<PrivacyView, string> = {
  list: 'PRIVACY & SECURITY',
  pin: 'CHANGE PIN',
  devices: 'MANAGE DEVICES',
  data: 'DATA PRIVACY SETTINGS',
}

const dataPrivacyOptions = [
  { key: 'encryptRecords', label: 'Encrypt Health Records', desc: 'Apply end-to-end encryption to stored compliance and lab result data.' },
  { key: 'shareAnalytics', label: 'Share Analytics with Department', desc: 'Allow anonymized compliance trends to be visible to your department head.' },
  { key: 'telemetryLogging', label: 'Enable Telemetry Logging', desc: 'Log account activity on this device for security auditing purposes.' },
] as const

export default function ProfileSharedModal({ controller }: { controller: ProfileController }) {
  const recentActivityLogs = controller.activityLogs.slice(0, ACTIVITY_LOG_PREVIEW_LIMIT)
  const {
    activeModal, privacyView, setPrivacyView, closeModal, activityLogs, currentPin, setCurrentPin,
    newPin, setNewPin, confirmPin, setConfirmPin, pinAttempted, pinErrorMessage, pinServerError,
    pinSaved, handlePinInput, handleUpdatePin, devices, removeDevice, dataToggles, toggleDataPrivacy,
    displayName, setDisplayName, email, setEmail, phone, setPhone, saveError, handleSave, saved,
    emailChangePending,
    loadAllActivityLogs,
  } = controller

  return (
      <AnimatePresence>
        {activeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              style={{ background: '#fff', borderRadius: 24, width: '100%', maxWidth: 360, padding: 22, boxShadow: '0 24px 48px rgba(0,0,0,0.2)', maxHeight: '80vh', overflowY: 'auto' }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {activeModal === 'privacy' && privacyView !== 'list' && (
                    <button onClick={() => setPrivacyView('list')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1f3151', padding: 4, marginLeft: -4, display: 'flex' }}>
                      <ChevronLeft size={18} />
                    </button>
                  )}
                  <span style={{ fontFamily: 'Poppins,sans-serif', fontSize: 16, fontWeight: 800, color: '#1f3151', letterSpacing: '0.02em' }}>
                    {activeModal === 'activity' && 'ACTIVITY LOGS'}
                    {activeModal === 'privacy' && privacyViewTitle[privacyView]}
                    {activeModal === 'account' && 'ACCOUNT SETTINGS'}
                  </span>
                </div>
                <button onClick={closeModal} style={{ width: 28, height: 28, borderRadius: '50%', background: '#f1f5f9', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a0aec0', flexShrink: 0 }}>
                  <X size={14} />
                </button>
              </div>

              {activeModal === 'activity' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 6 }}>
                    <ActivityLogExportButton entries={activityLogs} loadAllEntries={loadAllActivityLogs} />
                  </div>
                  {recentActivityLogs.map((log, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, padding: '14px 0', borderTop: i > 0 ? '1px solid #e2e8f0' : 'none' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#008d46', flexShrink: 0, marginTop: 5 }} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#1f3151', marginBottom: 3 }}>{log.title}</div>
                        <div style={{ fontSize: 11, color: '#a0aec0' }}>{formatLogTime(log.time)}</div>
                      </div>
                    </div>
                  ))}
                  {activityLogs.length > ACTIVITY_LOG_PREVIEW_LIMIT && (
                    <p style={{ fontSize: 11, color: '#a0aec0', marginTop: 12, textAlign: 'center' }}>
                      Showing the {ACTIVITY_LOG_PREVIEW_LIMIT} most recent entries. CSV includes full history.
                    </p>
                  )}
                  {activityLogs.length === 0 && (
                    <div style={{ textAlign: 'center', color: '#a0aec0', fontSize: 12, padding: '20px 0' }}>No activity yet.</div>
                  )}
                </div>
              )}

              {activeModal === 'privacy' && privacyView === 'list' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {mobilePrivacyRows.map(row => (
                    <button key={row.label} onClick={() => setPrivacyView(row.view)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, background: '#f8fafc', border: 'none', borderRadius: 14, padding: '14px 16px', cursor: 'pointer' }}>
                      <row.icon size={17} color="#1f3151" strokeWidth={1.5} />
                      <span style={{ flex: 1, fontSize: 13, fontWeight: 700, color: '#1f3151', textAlign: 'left' }}>{row.label}</span>
                      <ChevronRight size={16} color="#cbd5e0" />
                    </button>
                  ))}
                </div>
              )}

              {activeModal === 'privacy' && privacyView === 'pin' && (
                <div>
                  <p style={{ fontSize: 12, color: '#a0aec0', lineHeight: 1.6, marginBottom: 20 }}>
                    Manage the PIN stored for your surveillance account.
                  </p>
                  {[
                    { label: 'Current PIN', value: currentPin, onChange: handlePinInput(setCurrentPin) },
                    { label: 'New PIN', value: newPin, onChange: handlePinInput(setNewPin) },
                    { label: 'Confirm New PIN', value: confirmPin, onChange: handlePinInput(setConfirmPin) },
                  ].map(f => (
                    <div key={f.label} style={{ marginBottom: 16 }}>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#718096', marginBottom: 6 }}>{f.label}</label>
                      <input
                        type="password"
                        inputMode="numeric"
                        value={f.value}
                        onChange={e => f.onChange(e.target.value)}
                        placeholder="••••"
                        style={{ width: '100%', padding: '12px 14px', border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 15, letterSpacing: '0.3em', fontFamily: 'Public Sans,sans-serif', color: '#1f3151', outline: 'none', boxSizing: 'border-box', background: '#f8fafc' }}
                      />
                    </div>
                  ))}
                  {pinAttempted && pinErrorMessage && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: 11, fontWeight: 700, color: '#c53030', marginBottom: 16 }}>
                      {pinErrorMessage}
                    </motion.p>
                  )}
                  {pinAttempted && !pinErrorMessage && pinServerError && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: 11, fontWeight: 700, color: '#c53030', marginBottom: 16 }}>
                      {pinServerError}
                    </motion.p>
                  )}
                  <button
                    onClick={handleUpdatePin}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, background: '#008d46', color: '#fff', border: 'none', borderRadius: 14, fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                  >
                    <AnimatePresence mode="wait">
                      {pinSaved
                        ? <motion.span key="saved" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Check size={15} /> PIN Updated!</motion.span>
                        : <motion.span key="save" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Update PIN</motion.span>
                      }
                    </AnimatePresence>

                  </button>
                </div>
              )}

              {activeModal === 'privacy' && privacyView === 'devices' && (
                <div>
                  <p style={{ fontSize: 12, color: '#a0aec0', lineHeight: 1.6, marginBottom: 16 }}>
                    View and authenticate devices linked to your VMMC profile.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {devices.map(d => (
                      <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#f8fafc', borderRadius: 14, padding: '12px 14px' }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: d.isCurrent ? '#e6f9ee' : '#fff', border: d.isCurrent ? 'none' : '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Smartphone size={16} color={d.isCurrent ? '#008d46' : '#718096'} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: '#1f3151' }}>{d.name}</div>
                          <div style={{ fontSize: 10, color: '#a0aec0', marginTop: 2 }}>{d.deviceType ?? 'Device'} • {formatRelativeTime(d.lastActive)}</div>
                        </div>
                        {d.isCurrent ? (
                          <span style={{ fontSize: 9, fontWeight: 800, color: '#008d46', background: '#e6f9ee', borderRadius: 999, padding: '4px 8px', textTransform: 'uppercase', flexShrink: 0, whiteSpace: 'nowrap' }}>This Device</span>
                        ) : (
                          <button onClick={() => removeDevice(d.id)} style={{ fontSize: 10, fontWeight: 800, color: '#e53e3e', background: 'none', border: 'none', cursor: 'pointer', textTransform: 'uppercase', flexShrink: 0 }}>Remove</button>
                        )}
                      </div>
                    ))}
                    {devices.length === 0 && (
                      <div style={{ textAlign: 'center', color: '#a0aec0', fontSize: 12, padding: '20px 0' }}>No other devices registered.</div>
                    )}
                  </div>
                </div>
              )}

              {activeModal === 'privacy' && privacyView === 'data' && (
                <div>
                  <p style={{ fontSize: 12, color: '#a0aec0', lineHeight: 1.6, marginBottom: 4 }}>
                    Enforce health registry encryption and adjust data telemetry visibility rules.
                  </p>
                  <div>
                    {dataPrivacyOptions.map((opt, i) => (
                      <div key={opt.key} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderTop: i > 0 ? '1px solid #e2e8f0' : 'none' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#1f3151', marginBottom: 2 }}>{opt.label}</div>
                          <div style={{ fontSize: 11, color: '#a0aec0', lineHeight: 1.4 }}>{opt.desc}</div>
                        </div>
                        <ToggleSwitch checked={dataToggles[opt.key]} onChange={() => toggleDataPrivacy(opt.key)} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeModal === 'account' && (
                <div>
                  {[
                    { label: 'Display Name', value: displayName, onChange: setDisplayName },
                    { label: 'Email Address', value: email, onChange: setEmail },
                    { label: 'Mobile Number', value: phone, onChange: setPhone },
                  ].map(f => (
                    <div key={f.label} style={{ marginBottom: 16 }}>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#718096', marginBottom: 6 }}>{f.label}</label>
                      <input
                        value={f.value}
                        onChange={e => f.onChange(e.target.value)}
                        style={{ width: '100%', padding: '12px 14px', border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 13, fontFamily: 'Public Sans,sans-serif', color: '#1f3151', outline: 'none', boxSizing: 'border-box', background: '#f8fafc' }}
                      />
                    </div>
                  ))}
                  {saveError && (
                    <p style={{ fontSize: 11, fontWeight: 700, color: '#c53030', marginBottom: 12 }}>{saveError}</p>
                  )}
                  <button
                    onClick={handleSave}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, background: '#008d46', color: '#fff', border: 'none', borderRadius: 14, fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer', marginTop: 4 }}
                  >
                    <AnimatePresence mode="wait">
                      {saved
                        ? <motion.span key="saved" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Check size={15} /> Saved!</motion.span>
                        : <motion.span key="save" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{emailChangePending ? 'Confirm Email' : 'Save Changes'}</motion.span>
                      }
                    </AnimatePresence>
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

  )
}
