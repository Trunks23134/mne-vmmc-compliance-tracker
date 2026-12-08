import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { Activity, Check, ChevronLeft, ChevronRight, Clock, Info, Lock, Settings, Shield, Smartphone } from 'lucide-react'
import { fadeRise } from '@/lib/motion'
import { getInitials, getPreciseRole } from '@/lib/auth'
import { formatLogTime } from '@/lib/format'
import ActivityLogExportButton from '@/components/ActivityLogExportButton'
import { formatProfileRelativeTime as formatRelativeTime, type ProfileController } from '@/lib/useProfileController'
import { ACTIVITY_LOG_PREVIEW_LIMIT, type PrivacyView } from '@/lib/profile-types'

const securityRows: { icon: typeof Lock; title: string; desc: string; action: string; view: PrivacyView | null }[] = [
  { icon: Lock, title: 'Change PIN', desc: 'Manage the PIN stored for your surveillance account.', action: 'CHANGE PIN', view: 'pin' },
  { icon: Smartphone, title: 'Manage Registered Devices', desc: 'View and authenticate devices linked to your VMMC profile.', action: 'CONFIGURE', view: 'devices' },
  { icon: Shield, title: 'Data Privacy Settings', desc: 'Enforce health registry encryption and adjust data telemetry visibility rules.', action: 'REVIEW SETTINGS', view: 'data' },
  { icon: Shield, title: 'Two-Factor Authentication', desc: 'Required at every sign-in. A code is sent to your registered email.', action: 'REQUIRED', view: null },
]

export default function ProfileDesktopView({ controller }: { controller: ProfileController }) {
  const router = useRouter()
  const recentActivityLogs = controller.activityLogs.slice(0, ACTIVITY_LOG_PREVIEW_LIMIT)
  const {
    displayName, setDisplayName, email, setEmail, emailCode, setEmailCode, emailChangePending, phone, setPhone, jobTitle,
    employeeId, saved, saveError, setActiveModal, setPrivacyView, role, adminView, setAdminView,
    activityLogs, loginHistoryEntries, signatureImage, signatureSaving, signatureError, drawMode, hasDrawn,
    canvasRef, signatureFileRef, adminPrivacyView, setAdminPrivacyView, currentPassword, setCurrentPassword,
    newPassword, setNewPassword, confirmPassword, setConfirmPassword, pwAttempted, pwSaved, pwServerError,
    adminStats, adminPrivacyRows, inputStyle, focusInput, blurInput,
    startDraw, drawStroke, endDraw, openDrawPad, clearCanvas, saveDrawing, handleSignatureFile,
    deleteSignature, pwErrorMessage, handleUpdatePassword, handleAdminBackDesktop, adminBackLabelDesktop,
    loadAllActivityLogs,
    handleLogout, handleSave,
  } = controller

  return (
    <>
      {/* Tablet / desktop profile */}
      <div className="hidden sm:block">
        {role === 'admin' ? (
          adminView ? (
            <>
              <motion.div custom={0} variants={fadeRise} initial="hidden" animate="visible" style={{ marginBottom: 24 }}>
                <button
                  onClick={handleAdminBackDesktop}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: '#2b6cb0', fontSize: 13, fontWeight: 800, letterSpacing: '0.02em', textTransform: 'uppercase', padding: 0 }}
                >
                  <ChevronLeft size={16} /> {adminBackLabelDesktop}
                </button>
              </motion.div>

              <div className="flex flex-col lg:flex-row gap-6" style={{ alignItems: 'flex-start' }}>
                <div className="w-full lg:w-[340px] lg:flex-shrink-0 flex flex-col gap-6">
                  <motion.div custom={1} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ height: 100, background: 'linear-gradient(135deg, #1f3151 0%, #1c4b6e 100%)' }} />
                    <div style={{ padding: '0 24px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -42 }}>
                      <div style={{ width: 84, height: 84, borderRadius: '50%', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Poppins,sans-serif', fontWeight: 800, fontSize: 28, color: '#1f3151', border: '5px solid #fff', marginBottom: 16 }}>{getInitials(displayName)}</div>
                      <div style={{ fontFamily: 'Poppins,sans-serif', fontWeight: 800, fontSize: 20, color: '#1f3151', textAlign: 'center' }}>{displayName}</div>
                      <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#2b6cb0', margin: '6px 0 8px', textAlign: 'center' }}>{jobTitle}</div>
                      <div style={{ fontSize: 13, color: '#a0aec0', textAlign: 'center', marginBottom: 32 }}>{employeeId}</div>
                      <motion.button onClick={handleLogout} whileHover={{ filter: 'brightness(0.95)', y: -1 }} whileTap={{ scale: 0.98 }}
                        style={{ width: '100%', padding: '14px 0', background: '#fff5f5', color: '#e53e3e', border: 'none', borderRadius: 999, fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', cursor: 'pointer' }}
                      >LOGOUT FROM SESSION</motion.button>
                    </div>
                  </motion.div>

                  <motion.div custom={2} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, padding: '32px 28px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Activity size={20} color="#2b6cb0" />
                        <span style={{ fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#1f3151' }}>PERFORMANCE<br/>OVERVIEW</span>
                      </div>
                      <span style={{ color: '#a0aec0', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', textAlign: 'right', lineHeight: 1.3 }}>ALL<br/>TIME</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                      {adminStats.map(s => (
                        <div key={s.label} style={{ textAlign: 'center' }}>
                          <div style={{ fontFamily: 'Poppins,sans-serif', fontSize: 22, fontWeight: 800, color: s.color, marginBottom: 4 }}>{s.value}</div>
                          <div style={{ fontSize: 9, color: '#a0aec0', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.label}</div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>

                <div className="w-full lg:flex-1 flex flex-col gap-6">
              {adminView === 'signature' && (
                <>
                  <motion.div custom={1} variants={fadeRise} initial="hidden" animate="visible" style={{ marginBottom: 24 }}>
                    <h1 style={{ fontFamily: 'Poppins,sans-serif', fontSize: 24, fontWeight: 800, color: '#1f3151', marginBottom: 4 }}>Digital Signature</h1>
                  </motion.div>

                  <motion.div custom={2} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, padding: 32, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: 24 }}>
                    {drawMode ? (
                      <>
                        <div style={{ fontSize: 11, fontWeight: 800, color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 14, textAlign: 'center' }}>Draw your signature below</div>
                        <canvas
                          ref={canvasRef}
                          width={480}
                          height={200}
                          onPointerDown={startDraw}
                          onPointerMove={drawStroke}
                          onPointerUp={endDraw}
                          onPointerLeave={endDraw}
                          style={{ display: 'block', width: '100%', maxWidth: 480, height: 200, margin: '0 auto 20px', background: '#f8fafc', borderRadius: 16, border: '1px dashed #cbd5e0', touchAction: 'none' }}
                        />
                        <div style={{ display: 'flex', gap: 12, maxWidth: 320, margin: '0 auto' }}>
                          <button onClick={clearCanvas} style={{ flex: 1, padding: '13px 0', background: '#fff', color: '#1f3151', border: '1px solid #e2e8f0', borderRadius: 999, fontFamily: 'Poppins,sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', cursor: 'pointer' }}>Clear</button>
                          <button
                            onClick={saveDrawing}
                            disabled={!hasDrawn || signatureSaving}
                            style={{ flex: 1, padding: '13px 0', background: hasDrawn ? '#008d46' : '#a0e0bc', color: '#fff', border: 'none', borderRadius: 999, fontFamily: 'Poppins,sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', cursor: hasDrawn ? 'pointer' : 'not-allowed', opacity: signatureSaving ? 0.75 : 1 }}
                          >
                            {signatureSaving ? 'Saving…' : 'Save Signature'}
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ background: '#f1f5f9', borderRadius: 16, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, overflow: 'hidden' }}>
                          {signatureImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={signatureImage} alt="Saved signature" style={{ maxWidth: '85%', maxHeight: '85%', objectFit: 'contain' }} />
                          ) : (
                            <span style={{ fontSize: 13, color: '#a0aec0', fontStyle: 'italic' }}>No signature saved</span>
                          )}
                        </div>
                        {signatureError && (
                          <p style={{ fontSize: 11, fontWeight: 700, color: '#c53030', marginTop: -10, marginBottom: 14, textAlign: 'center' }}>{signatureError}</p>
                        )}
                        <div style={{ display: 'flex', gap: 12, maxWidth: 320, margin: signatureImage ? '0 auto 12px' : '0 auto' }}>
                          <button onClick={openDrawPad} disabled={signatureSaving} style={{ flex: 1, padding: '13px 0', background: '#fff', color: '#1f3151', border: '1px solid #e2e8f0', borderRadius: 999, fontFamily: 'Poppins,sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', cursor: 'pointer' }}>{signatureImage ? 'Redraw' : 'Draw'}</button>
                          <button onClick={() => signatureFileRef.current?.click()} disabled={signatureSaving} style={{ flex: 1, padding: '13px 0', background: '#2b6cb0', color: '#fff', border: 'none', borderRadius: 999, fontFamily: 'Poppins,sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', cursor: 'pointer' }}>{signatureSaving ? 'Saving…' : signatureImage ? 'Replace' : 'Upload'}</button>
                          <input ref={signatureFileRef} type="file" accept="image/png" style={{ display: 'none' }} onChange={handleSignatureFile} />
                        </div>
                        {signatureImage && (
                          <div style={{ maxWidth: 320, margin: '0 auto' }}>
                            <button onClick={deleteSignature} disabled={signatureSaving} style={{ width: '100%', padding: '13px 0', background: '#fff5f5', color: '#e53e3e', border: 'none', borderRadius: 999, fontFamily: 'Poppins,sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', cursor: 'pointer' }}>Delete Signature</button>
                          </div>
                        )}
                      </>
                    )}
                  </motion.div>

                  <motion.div custom={3} variants={fadeRise} initial="hidden" animate="visible" style={{ display: 'flex', gap: 12, background: '#fffaf0', border: '1px solid #feebc8', borderRadius: 16, padding: 18 }}>
                    <Info size={18} color="#dd8b3a" strokeWidth={2} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#b7791f', lineHeight: 1.6, textTransform: 'uppercase', letterSpacing: '0.01em' }}>
                      Your signature will be applied automatically to all approved medical clearance
                    </span>
                  </motion.div>
                </>
              )}

              {adminView === 'privacy' && (
                <>
                  <motion.div custom={1} variants={fadeRise} initial="hidden" animate="visible" style={{ marginBottom: 24 }}>
                    <h1 style={{ fontFamily: 'Poppins,sans-serif', fontSize: 24, fontWeight: 800, color: '#1f3151', marginBottom: 4 }}>
                      {adminPrivacyView === 'list' ? 'Privacy & Security' : adminPrivacyRows.find(r => r.view === adminPrivacyView)?.label}
                    </h1>
                    {adminPrivacyView === 'list' && <p style={{ fontSize: 13, color: '#718096', margin: 0 }}>Manage sign-in credentials, verification, and session history for your Admin account.</p>}
                  </motion.div>

                  {adminPrivacyView === 'list' && (
                    <motion.div custom={2} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, padding: '8px 32px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                      {adminPrivacyRows.map((row, i) => (
                        <button
                          key={row.label}
                          onClick={() => { if (row.view) setAdminPrivacyView(row.view) }}
                          disabled={!row.view}
                          className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5"
                          style={{ width: '100%', padding: '20px 0', background: 'none', border: 'none', borderTop: i > 0 ? '1px solid #e2e8f0' : 'none', cursor: row.view ? 'pointer' : 'default', textAlign: 'left' }}
                        >
                          <div style={{ width: 44, height: 44, borderRadius: 12, background: row.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <row.icon size={20} color={row.color} strokeWidth={1.5} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontFamily: 'Poppins,sans-serif', fontSize: 14, fontWeight: 800, color: '#1f3151', marginBottom: 4 }}>{row.label}</div>
                            <div style={{ fontSize: 12, color: '#a0aec0', lineHeight: 1.5 }}>{row.subtitle}</div>
                          </div>
                          {row.view
                            ? <ChevronRight size={18} color="#cbd5e0" style={{ flexShrink: 0 }} />
                            : <span style={{ fontSize: 9, fontWeight: 800, color: '#008d46', background: '#e6f9ee', borderRadius: 999, padding: '5px 9px', letterSpacing: '0.04em' }}>REQUIRED</span>}
                        </button>
                      ))}
                    </motion.div>
                  )}

                  {adminPrivacyView === 'password' && (
                    <motion.div custom={2} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, padding: 32, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                      <p style={{ fontSize: 13, color: '#a0aec0', lineHeight: 1.6, marginBottom: 24 }}>
                        Update the password used to sign in to your Admin account.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5" style={{ marginBottom: 20 }}>
                        {[
                          { label: 'Current Password', value: currentPassword, onChange: setCurrentPassword },
                          { label: 'New Password', value: newPassword, onChange: setNewPassword },
                        ].map(f => (
                          <div key={f.label}>
                            <label style={{ display: 'block', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#718096', marginBottom: 8 }}>{f.label}</label>
                            <input type="password" value={f.value} onChange={e => f.onChange(e.target.value)} placeholder="••••••••" style={inputStyle} onFocus={focusInput} onBlur={blurInput} />
                          </div>
                        ))}
                      </div>
                      <div style={{ marginBottom: 24, maxWidth: 320 }}>
                        <label style={{ display: 'block', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#718096', marginBottom: 8 }}>Confirm New Password</label>
                        <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" style={inputStyle} onFocus={focusInput} onBlur={blurInput} />
                      </div>
                      {pwAttempted && pwErrorMessage && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: 12, fontWeight: 700, color: '#c53030', marginBottom: 20 }}>
                          {pwErrorMessage}
                        </motion.p>
                      )}
                      {pwAttempted && !pwErrorMessage && pwServerError && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: 12, fontWeight: 700, color: '#c53030', marginBottom: 20 }}>
                          {pwServerError}
                        </motion.p>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <motion.button onClick={() => handleUpdatePassword(() => { setAdminView(null); setAdminPrivacyView('list') })} whileHover={{ filter: 'brightness(1.1)', y: -1 }} whileTap={{ scale: 0.97 }}
                          style={{ background: '#008d46', color: '#fff', border: 'none', borderRadius: 999, padding: '12px 24px', fontFamily: 'Poppins,sans-serif', fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer', minWidth: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                        >
                          <AnimatePresence mode="wait">
                            {pwSaved
                              ? <motion.span key="saved" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Check size={16} /> PASSWORD UPDATED!</motion.span>
                              : <motion.span key="save" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>UPDATE PASSWORD</motion.span>
                            }
                          </AnimatePresence>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {adminPrivacyView === 'history' && (
                    <motion.div custom={2} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, padding: 32, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                      <p style={{ fontSize: 13, color: '#a0aec0', lineHeight: 1.6, marginBottom: 20 }}>
                        Recent sign-ins to your Admin account.
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {loginHistoryEntries.map((entry, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, background: '#f8fafc', borderRadius: 14, padding: 16 }}>
                            <div style={{ width: 40, height: 40, borderRadius: 10, background: entry.current ? '#e6f9ee' : '#fff', border: entry.current ? 'none' : '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              <Clock size={18} color={entry.current ? '#008d46' : '#718096'} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: 13, fontWeight: 700, color: '#1f3151' }}>{entry.device}</div>
                              <div style={{ fontSize: 11, color: '#a0aec0', marginTop: 2 }}>{entry.ip ?? 'Unknown IP'} • {formatRelativeTime(entry.time)}</div>
                            </div>
                            {entry.current && (
                              <span style={{ fontSize: 10, fontWeight: 800, color: '#008d46', background: '#e6f9ee', borderRadius: 999, padding: '5px 10px', textTransform: 'uppercase', flexShrink: 0, whiteSpace: 'nowrap' }}>Current</span>
                            )}
                          </div>
                        ))}
                        {loginHistoryEntries.length === 0 && (
                          <div style={{ textAlign: 'center', color: '#a0aec0', fontSize: 12, padding: '20px 0' }}>No sign-ins recorded yet.</div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </>
              )}
                </div>
              </div>
            </>
          ) : (
            <>
              <motion.div custom={0} variants={fadeRise} initial="hidden" animate="visible" style={{ marginBottom: 32 }}>
                <h1 style={{ fontFamily: 'Poppins,sans-serif', fontSize: 26, fontWeight: 800, color: '#1f3151', marginBottom: 4 }}>Admin Profile &amp; Security</h1>
                <p style={{ fontSize: 14, color: '#718096', marginBottom: 0 }}>Manage your credentials, digital signature, and account security as Medical Director.</p>
              </motion.div>

              <div className="flex flex-col lg:flex-row gap-6" style={{ alignItems: 'flex-start' }}>
                <div className="w-full lg:w-[340px] lg:flex-shrink-0 flex flex-col gap-6">
                  <motion.div custom={1} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ height: 100, background: 'linear-gradient(135deg, #1f3151 0%, #1c4b6e 100%)' }} />
                    <div style={{ padding: '0 24px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -42 }}>
                      <div style={{ width: 84, height: 84, borderRadius: '50%', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Poppins,sans-serif', fontWeight: 800, fontSize: 28, color: '#1f3151', border: '5px solid #fff', marginBottom: 16 }}>{getInitials(displayName)}</div>
                      <div style={{ fontFamily: 'Poppins,sans-serif', fontWeight: 800, fontSize: 20, color: '#1f3151', textAlign: 'center' }}>{displayName}</div>
                      <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#2b6cb0', margin: '6px 0 8px', textAlign: 'center' }}>{jobTitle}</div>
                      <div style={{ fontSize: 13, color: '#a0aec0', textAlign: 'center', marginBottom: 32 }}>{employeeId}</div>
                      <motion.button onClick={handleLogout} whileHover={{ filter: 'brightness(0.95)', y: -1 }} whileTap={{ scale: 0.98 }}
                        style={{ width: '100%', padding: '14px 0', background: '#fff5f5', color: '#e53e3e', border: 'none', borderRadius: 999, fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', cursor: 'pointer' }}
                      >LOGOUT FROM SESSION</motion.button>
                    </div>
                  </motion.div>

                  <motion.div custom={2} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, padding: '32px 28px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Activity size={20} color="#2b6cb0" />
                        <span style={{ fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#1f3151' }}>PERFORMANCE<br/>OVERVIEW</span>
                      </div>
                      <span style={{ color: '#a0aec0', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', textAlign: 'right', lineHeight: 1.3 }}>ALL<br/>TIME</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                      {adminStats.map(s => (
                        <div key={s.label} style={{ textAlign: 'center' }}>
                          <div style={{ fontFamily: 'Poppins,sans-serif', fontSize: 22, fontWeight: 800, color: s.color, marginBottom: 4 }}>{s.value}</div>
                          <div style={{ fontSize: 9, color: '#a0aec0', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.label}</div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>

                <div className="w-full lg:flex-1 flex flex-col gap-6">
                  <motion.div custom={1} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, padding: '32px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                      <Clock size={18} color="#4299e1" />
                      <span style={{ fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#1f3151' }}>DIGITAL SIGNATURE</span>
                    </div>
                    <div className="flex flex-col xl:flex-row items-center gap-6">
                      <div style={{ background: '#f1f5f9', borderRadius: 16, width: '100%', maxWidth: 220, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                        {signatureImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={signatureImage} alt="Saved signature" style={{ maxWidth: '85%', maxHeight: '85%', objectFit: 'contain' }} />
                        ) : (
                          <span style={{ fontSize: 12, color: '#a0aec0', fontStyle: 'italic' }}>No signature saved</span>
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, color: '#718096', lineHeight: 1.6, marginBottom: 16 }}>Applied automatically to all approved medical clearances.</div>
                        <motion.button onClick={() => setAdminView('signature')} whileHover={{ filter: 'brightness(1.1)', y: -1 }} whileTap={{ scale: 0.97 }}
                          style={{ background: '#008d46', color: '#fff', border: 'none', borderRadius: 999, padding: '12px 24px', fontFamily: 'Poppins,sans-serif', fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}
                        >
                          Manage Signature
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div custom={2} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, padding: '32px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                      <Shield size={18} color="#38a169" />
                      <span style={{ fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#1f3151' }}>PRIVACY &amp; SECURITY</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {adminPrivacyRows.map((row, i) => (
                        <button
                          key={row.label}
                          onClick={() => {
                            if (!row.view) return
                            setAdminView('privacy')
                            setAdminPrivacyView(row.view)
                          }}
                          disabled={!row.view}
                          className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5"
                          style={{ width: '100%', padding: '20px 0', background: 'none', border: 'none', borderTop: i > 0 ? '1px solid #e2e8f0' : 'none', cursor: row.view ? 'pointer' : 'default', textAlign: 'left' }}
                        >
                          <div style={{ width: 44, height: 44, borderRadius: 12, background: row.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <row.icon size={20} color={row.color} strokeWidth={1.5} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontFamily: 'Poppins,sans-serif', fontSize: 14, fontWeight: 800, color: '#1f3151', marginBottom: 4 }}>{row.label}</div>
                            <div style={{ fontSize: 12, color: '#a0aec0', lineHeight: 1.5 }}>{row.subtitle}</div>
                          </div>
                          {row.view
                            ? <ChevronRight size={18} color="#cbd5e0" style={{ flexShrink: 0 }} />
                            : <span style={{ fontSize: 9, fontWeight: 800, color: '#008d46', background: '#e6f9ee', borderRadius: 999, padding: '5px 9px', letterSpacing: '0.04em' }}>REQUIRED</span>}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </div>
              </div>
            </>
          )
        ) : (
        <>
        <motion.div custom={0} variants={fadeRise} initial="hidden" animate="visible" style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: 'Poppins,sans-serif', fontSize: 26, fontWeight: 800, color: '#1f3151', marginBottom: 4 }}>Profile & Security</h1>
          <p style={{ fontSize: 14, color: '#718096', marginBottom: 0 }}>Manage personal details, inspect surveillance audits, review login sessions, and edit security constraints.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-6 items-stretch">
          <div className="contents">
            <motion.div className="lg:col-start-1 lg:row-start-1" custom={1} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: 100, background: 'linear-gradient(135deg, #093c2b 0%, #008d46 100%)' }} />
              <div style={{ padding: '0 24px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -42 }}>
                <div style={{ width: 84, height: 84, borderRadius: '50%', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Poppins,sans-serif', fontWeight: 800, fontSize: 28, color: '#1f3151', border: '5px solid #fff', marginBottom: 16 }}>{getInitials(displayName)}</div>
                <div style={{ fontFamily: 'Poppins,sans-serif', fontWeight: 800, fontSize: 20, color: '#1f3151', textAlign: 'center' }}>{displayName}</div>
                <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#008d46', margin: '6px 0 8px' }}>{jobTitle}</div>
                <div style={{ fontSize: 13, color: '#a0aec0', textAlign: 'center', marginBottom: 32 }}>{employeeId}</div>
                <motion.button onClick={handleLogout} whileHover={{ filter: 'brightness(0.95)', y: -1 }} whileTap={{ scale: 0.98 }}
                  style={{ width: '100%', padding: '14px 0', background: '#fff5f5', color: '#e53e3e', border: 'none', borderRadius: 999, fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', cursor: 'pointer' }}
                >LOGOUT FROM SESSION</motion.button>
              </div>
            </motion.div>

            <motion.div className="lg:col-start-1 lg:row-start-2" custom={2} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, padding: '32px 28px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Activity size={20} color="#008d46" />
                  <span style={{ fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#1f3151' }}>ACTIVITY<br/>LOGS</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: '#a0aec0', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', textAlign: 'right', lineHeight: 1.3 }}>LATEST<br/>{ACTIVITY_LOG_PREVIEW_LIMIT}</span>
                  <ActivityLogExportButton entries={activityLogs} loadAllEntries={loadAllActivityLogs} />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {recentActivityLogs.map((log, i) => (
                  <motion.div key={i} custom={i + 3} variants={fadeRise} initial="hidden" animate="visible" style={{ display: 'flex', gap: 12 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#008d46', flexShrink: 0, marginTop: 6 }} />
                    <div>
                      <div style={{ fontFamily: 'Public Sans,sans-serif', fontSize: 14, fontWeight: 700, color: '#1f3151', marginBottom: 4, lineHeight: 1.3 }}>{log.title}</div>
                      <div style={{ fontSize: 11, color: '#a0aec0', lineHeight: 1.5 }}>{formatLogTime(log.time)} · IP: {log.ip ?? 'Unknown'}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="contents">
            <motion.div className="lg:col-start-2 lg:row-start-1" custom={1} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, padding: '32px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                <Settings size={18} color="#008d46" />
                <span style={{ fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#1f3151' }}>ACCOUNT SETTINGS</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5" style={{ marginBottom: 20 }}>
                {[{ label: 'DISPLAY NAME', value: displayName, onChange: setDisplayName }, { label: 'EMAIL ADDRESS', value: email, onChange: setEmail }].map(f => (
                  <div key={f.label}>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#718096', marginBottom: 8 }}>{f.label}</label>
                    <input value={f.value} onChange={e => f.onChange(e.target.value)} style={inputStyle} onFocus={focusInput} onBlur={blurInput} />
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 28 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#718096', marginBottom: 8 }}>OFFICE PHONE / MOBILE NO.</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} onFocus={focusInput} onBlur={blurInput} />
                {getPreciseRole() === 'ADMIN' && phone && (
                  <button
                    type="button"
                    onClick={() => router.push('/compliance')}
                    style={{ marginTop: 10, border: 'none', background: 'none', color: '#008d46', fontSize: 12, fontWeight: 800, cursor: 'pointer', padding: 0 }}
                  >
                    Open Compliance Registry
                  </button>
                )}
              </div>
              {emailChangePending && (
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#718096', marginBottom: 8 }}>CONFIRMATION CODE</label>
                  <input
                    value={emailCode}
                    onChange={e => setEmailCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    inputMode="numeric"
                    placeholder="6-digit code"
                    style={{ ...inputStyle, width: '100%', boxSizing: 'border-box', letterSpacing: '0.18em' }}
                  />
                </div>
              )}
              {saveError && (
                <p style={{ fontSize: 12, fontWeight: 700, color: '#c53030', marginBottom: 16, textAlign: 'right' }}>{saveError}</p>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <motion.button onClick={handleSave} whileHover={{ filter: 'brightness(1.1)', y: -1 }} whileTap={{ scale: 0.97 }}
                  style={{ background: '#008d46', color: '#fff', border: 'none', borderRadius: 999, padding: '12px 24px', fontFamily: 'Poppins,sans-serif', fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer', minWidth: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                >
                  <AnimatePresence mode="wait">
                    {saved
                      ? <motion.span key="saved" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Check size={16} /> SAVED!</motion.span>
                      : <motion.span key="save" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{emailChangePending ? 'CONFIRM EMAIL' : 'SAVE CHANGES'}</motion.span>
                    }
                  </AnimatePresence>
                </motion.button>
              </div>
            </motion.div>

            <motion.div className="lg:col-start-2 lg:row-start-2" custom={2} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 24, padding: '32px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                <Lock size={18} color="#008d46" />
                <span style={{ fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#1f3151' }}>PRIVACY &amp; SECURITY</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {securityRows.map(({ icon: Icon, title, desc, action, view }, i) => {
                  const actionLines = action.split(' ');
                  return (
                    <div key={title} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5" style={{ padding: '20px 0', borderTop: i > 0 ? '1px solid #e2e8f0' : 'none' }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Icon size={20} color="#1f3151" strokeWidth={1.5} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: 'Poppins,sans-serif', fontSize: 14, fontWeight: 800, color: '#1f3151', marginBottom: 4 }}>{title}</div>
                        <div style={{ fontSize: 12, color: '#a0aec0', lineHeight: 1.5 }}>{desc}</div>
                      </div>
                      {view ? (
                        <motion.button
                          onClick={() => { setActiveModal('privacy'); setPrivacyView(view) }}
                          whileHover={{ x: -2 }}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#008d46', fontSize: 11, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', flexShrink: 0, textAlign: 'center', lineHeight: 1.3 }}
                        >
                          {actionLines.map((line, idx) => <div key={idx}>{line}</div>)}
                        </motion.button>
                      ) : (
                        <span style={{ color: '#008d46', fontSize: 10, fontWeight: 800, letterSpacing: '0.05em', flexShrink: 0 }}>REQUIRED</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
        </>
        )}
      </div>


    </>
  )
}
