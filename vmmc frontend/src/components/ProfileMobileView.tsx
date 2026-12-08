import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, Clock, Info, LogOut, Shield, User } from 'lucide-react'
import { fadeRise } from '@/lib/motion'
import { calculateAge, formatBirthDate } from '@/lib/format'
import { formatProfileRelativeTime as formatRelativeTime, type ProfileController } from '@/lib/useProfileController'
import type { AdminView, MobileModalKey } from '@/lib/profile-types'

type MenuRow = { icon: typeof Clock; color: string; bg: string; label: string; modalKey: MobileModalKey | null; view?: AdminView }

const mobileMenuRows: MenuRow[] = [
  { icon: Clock, color: '#4299e1', bg: '#ebf8ff', label: 'Activity Logs', modalKey: 'activity' },
  { icon: Shield, color: '#38a169', bg: '#f0fff4', label: 'Privacy & Security', modalKey: 'privacy' },
  { icon: User, color: '#dd8b3a', bg: '#fffaf0', label: 'Account Security', modalKey: 'account' },
]

const adminMenuRows: MenuRow[] = [
  { icon: Clock, color: '#4299e1', bg: '#ebf8ff', label: 'Digital Signature', modalKey: null, view: 'signature' },
  { icon: Shield, color: '#38a169', bg: '#f0fff4', label: 'Privacy & Security', modalKey: null, view: 'privacy' },
]

export default function ProfileMobileView({ controller }: { controller: ProfileController }) {
  const {
    role, adminView, setAdminView, displayName, jobTitle, birthDate, employeeId, handleLogout, setActiveModal,
    handleAdminBack, adminBackLabel, signatureImage, drawMode, canvasRef, startDraw, drawStroke, endDraw,
    clearCanvas, saveDrawing, hasDrawn, signatureSaving, signatureError, openDrawPad, signatureFileRef,
    handleSignatureFile, deleteSignature, adminPrivacyRows, setAdminPrivacyView, adminPrivacyView,
    currentPassword, setCurrentPassword, newPassword, setNewPassword, confirmPassword, setConfirmPassword,
    emailChangePending, emailCode, setEmailCode, pwAttempted, pwErrorMessage, pwServerError, pwSaved,
    handleUpdatePassword, loginHistoryEntries, adminStats,
  } = controller

  return (
    <>
      {/* Mobile-native profile (phones, < sm) */}
      <div className="sm:hidden">
        {role === 'staff' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#f0fff4', border: '1px solid #c6f6d5', borderRadius: 16, padding: 14, marginBottom: 16 }}>
            <Shield size={18} color="#38a169" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: '#1f3151', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Email verification required</div>
              <div style={{ fontSize: 11, color: '#718096', marginTop: 3 }}>A code is sent for every sign-in.</div>
            </div>
          </div>
        )}
        {adminView ? (
          <div>
            <motion.button
              custom={0}
              variants={fadeRise}
              initial="hidden"
              animate="visible"
              onClick={handleAdminBack}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: '#2b6cb0', fontSize: 13, fontWeight: 800, letterSpacing: '0.02em', textTransform: 'uppercase', padding: 0, marginBottom: 20 }}
            >
              <ChevronLeft size={16} /> {adminBackLabel}
            </motion.button>

            {adminView === 'signature' && (
              <>
                <motion.div custom={1} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 20, padding: 20, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: 16 }}>
                  {drawMode ? (
                    <>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 10, textAlign: 'center' }}>Draw your signature below</div>
                      <canvas
                        ref={canvasRef}
                        width={300}
                        height={140}
                        onPointerDown={startDraw}
                        onPointerMove={drawStroke}
                        onPointerUp={endDraw}
                        onPointerLeave={endDraw}
                        style={{ display: 'block', width: 300, height: 140, maxWidth: '100%', margin: '0 auto 14px', background: '#f8fafc', borderRadius: 14, border: '1px dashed #cbd5e0', touchAction: 'none' }}
                      />
                      <div style={{ display: 'flex', gap: 10 }}>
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
                      <div style={{ background: '#f1f5f9', borderRadius: 14, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, overflow: 'hidden' }}>
                        {signatureImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={signatureImage} alt="Saved signature" style={{ maxWidth: '85%', maxHeight: '85%', objectFit: 'contain' }} />
                        ) : (
                          <span style={{ fontSize: 13, color: '#a0aec0', fontStyle: 'italic' }}>No signature saved</span>
                        )}
                      </div>
                      {signatureError && (
                        <p style={{ fontSize: 11, fontWeight: 700, color: '#c53030', marginTop: -8, marginBottom: 12, textAlign: 'center' }}>{signatureError}</p>
                      )}
                      <div style={{ display: 'flex', gap: 10, marginBottom: signatureImage ? 10 : 0 }}>
                        <button onClick={openDrawPad} disabled={signatureSaving} style={{ flex: 1, padding: '13px 0', background: '#fff', color: '#1f3151', border: '1px solid #e2e8f0', borderRadius: 999, fontFamily: 'Poppins,sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', cursor: 'pointer' }}>{signatureImage ? 'Redraw' : 'Draw'}</button>
                        <button onClick={() => signatureFileRef.current?.click()} disabled={signatureSaving} style={{ flex: 1, padding: '13px 0', background: '#2b6cb0', color: '#fff', border: 'none', borderRadius: 999, fontFamily: 'Poppins,sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', cursor: 'pointer' }}>{signatureSaving ? 'Saving…' : signatureImage ? 'Replace' : 'Upload'}</button>
                        <input ref={signatureFileRef} type="file" accept="image/png" style={{ display: 'none' }} onChange={handleSignatureFile} />
                      </div>
                      {signatureImage && (
                        <button onClick={deleteSignature} disabled={signatureSaving} style={{ width: '100%', padding: '13px 0', background: '#fff5f5', color: '#e53e3e', border: 'none', borderRadius: 999, fontFamily: 'Poppins,sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', cursor: 'pointer' }}>Delete Signature</button>
                      )}
                    </>
                  )}
                </motion.div>

                <motion.div custom={2} variants={fadeRise} initial="hidden" animate="visible" style={{ display: 'flex', gap: 10, background: '#fffaf0', border: '1px solid #feebc8', borderRadius: 14, padding: 14 }}>
                  <Info size={16} color="#dd8b3a" strokeWidth={2} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#b7791f', lineHeight: 1.5, textTransform: 'uppercase', letterSpacing: '0.01em' }}>
                    Your signature will be applied automatically to all approved medical clearance
                  </span>
                </motion.div>
              </>
            )}

            {adminView === 'privacy' && adminPrivacyView === 'list' && (
              <div>
                {adminPrivacyRows.map((row, i) => (
                  <motion.button
                    key={row.label}
                    custom={i + 1}
                    variants={fadeRise}
                    initial="hidden"
                    animate="visible"
                    onClick={() => { if (row.view) setAdminPrivacyView(row.view) }}
                    disabled={!row.view}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 16, padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: 12, border: 'none', cursor: row.view ? 'pointer' : 'default' }}
                  >
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: row.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <row.icon size={18} color={row.color} />
                    </div>
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1f3151' }}>{row.label}</div>
                      <div style={{ fontSize: 11, color: '#a0aec0', marginTop: 2 }}>{row.subtitle}</div>
                    </div>
                    {row.view
                      ? <ChevronRight size={18} color="#cbd5e0" />
                      : <span style={{ fontSize: 8, fontWeight: 800, color: '#008d46', background: '#e6f9ee', borderRadius: 999, padding: '5px 8px', letterSpacing: '0.04em' }}>REQUIRED</span>}
                  </motion.button>
                ))}
              </div>
            )}

            {adminView === 'privacy' && adminPrivacyView === 'password' && (
              <motion.div custom={1} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 20, padding: 20, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                <p style={{ fontSize: 12, color: '#a0aec0', lineHeight: 1.6, marginBottom: 20 }}>
                  Update the password used to sign in to your Admin account.
                </p>
                {[
                  { label: 'Current Password', value: currentPassword, onChange: setCurrentPassword },
                  { label: 'New Password', value: newPassword, onChange: setNewPassword },
                  { label: 'Confirm New Password', value: confirmPassword, onChange: setConfirmPassword },
                ].map(f => (
                  <div key={f.label} style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#718096', marginBottom: 6 }}>{f.label}</label>
                    <input
                      type="password"
                      value={f.value}
                      onChange={e => f.onChange(e.target.value)}
                      placeholder="••••••••"
                      style={{ width: '100%', padding: '12px 14px', border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 14, fontFamily: 'Public Sans,sans-serif', color: '#1f3151', outline: 'none', boxSizing: 'border-box', background: '#f8fafc' }}
                    />
                  </div>
                ))}
                {emailChangePending && (
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#718096', marginBottom: 6 }}>Confirmation Code</label>
                    <input
                      value={emailCode}
                      onChange={e => setEmailCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      inputMode="numeric"
                      placeholder="6-digit code"
                      style={{ width: '100%', padding: '12px 14px', border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 13, letterSpacing: '0.18em', fontFamily: 'Public Sans,sans-serif', color: '#1f3151', outline: 'none', boxSizing: 'border-box', background: '#f8fafc' }}
                    />
                  </div>
                )}
                {pwAttempted && pwErrorMessage && (
                  <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: 11, fontWeight: 700, color: '#c53030', marginBottom: 16 }}>
                    {pwErrorMessage}
                  </motion.p>
                )}
                {pwAttempted && !pwErrorMessage && pwServerError && (
                  <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: 11, fontWeight: 700, color: '#c53030', marginBottom: 16 }}>
                    {pwServerError}
                  </motion.p>
                )}
                <button
                  onClick={() => handleUpdatePassword()}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, background: '#008d46', color: '#fff', border: 'none', borderRadius: 14, fontFamily: 'Poppins,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                >
                  <AnimatePresence mode="wait">
                    {pwSaved
                      ? <motion.span key="saved" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Check size={15} /> Password Updated!</motion.span>
                      : <motion.span key="save" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Update Password</motion.span>
                    }
                  </AnimatePresence>
                </button>
              </motion.div>
            )}

            {adminView === 'privacy' && adminPrivacyView === 'history' && (
              <div>
                <p style={{ fontSize: 12, color: '#a0aec0', lineHeight: 1.6, marginBottom: 16 }}>
                  Recent sign-ins to your Admin account.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {loginHistoryEntries.map((entry, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', borderRadius: 16, padding: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: entry.current ? '#e6f9ee' : '#f8fafc', border: entry.current ? 'none' : '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Clock size={16} color={entry.current ? '#008d46' : '#718096'} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: '#1f3151' }}>{entry.device}</div>
                        <div style={{ fontSize: 10, color: '#a0aec0', marginTop: 2 }}>{entry.ip ?? 'Unknown IP'} • {formatRelativeTime(entry.time)}</div>
                      </div>
                      {entry.current && (
                        <span style={{ fontSize: 9, fontWeight: 800, color: '#008d46', background: '#e6f9ee', borderRadius: 999, padding: '4px 8px', textTransform: 'uppercase', flexShrink: 0, whiteSpace: 'nowrap' }}>Current</span>
                      )}
                    </div>
                  ))}
                  {loginHistoryEntries.length === 0 && (
                    <div style={{ textAlign: 'center', color: '#a0aec0', fontSize: 12, padding: '20px 0' }}>No sign-ins recorded yet.</div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
        <motion.div custom={0} variants={fadeRise} initial="hidden" animate="visible" style={{ background: '#fff', borderRadius: 20, padding: '28px 20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: 16, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
            <User size={36} color="#a0aec0" />
          </div>
          {role === 'admin' ? (
            <>
              <div style={{ fontFamily: 'Poppins,sans-serif', fontSize: 16, fontWeight: 800, color: '#1f3151', marginBottom: 4, textAlign: 'center' }}>{displayName}</div>
              <div style={{ fontSize: 12, color: '#718096', fontWeight: 600, marginBottom: 20, textAlign: 'center' }}>{jobTitle}</div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', width: '100%', gap: 8, marginBottom: 20 }}>
                {adminStats.map(s => (
                  <div key={s.label} style={{ textAlign: 'center' }}>
                    <div style={{ fontFamily: 'Poppins,sans-serif', fontSize: 18, fontWeight: 800, color: s.color, marginBottom: 4 }}>{s.value}</div>
                    <div style={{ fontSize: 9, color: '#a0aec0', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div style={{ fontFamily: 'Poppins,sans-serif', fontSize: 16, fontWeight: 800, color: '#1f3151', marginBottom: 8 }}>{displayName}</div>
              <span style={{ background: '#e6f9ee', color: '#008d46', borderRadius: 999, padding: '5px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.03em', marginBottom: 20 }}>{jobTitle}</span>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', width: '100%', gap: 8, marginBottom: 20 }}>
                {[{ label: 'Birthday', value: formatBirthDate(birthDate) }, { label: 'Age', value: calculateAge(birthDate) }, { label: 'Staff ID', value: employeeId }].map(f => (
                  <div key={f.label} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 9, color: '#a0aec0', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4 }}>{f.label}</div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#1f3151' }}>{f.value}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          <button
            onClick={handleLogout}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '13px 0', background: '#fff5f5', color: '#e53e3e', border: 'none', borderRadius: 999, fontFamily: 'Poppins,sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', cursor: 'pointer' }}
          >
            <LogOut size={14} strokeWidth={2.5} /> Logout From Session
          </button>
        </motion.div>

        {role === 'admin' && (
          <div style={{ fontSize: 11, fontWeight: 800, color: '#a0aec0', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10, marginLeft: 4 }}>Management</div>
        )}

        {(role === 'admin' ? adminMenuRows : mobileMenuRows).map((row, i) => (
          <motion.button
            key={row.label}
            custom={i + 1}
            variants={fadeRise}
            initial="hidden"
            animate="visible"
            onClick={() => (row.view ? setAdminView(row.view) : row.modalKey && setActiveModal(row.modalKey))}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 16, padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: 12, border: 'none', cursor: 'pointer' }}
          >
            <div style={{ width: 38, height: 38, borderRadius: 10, background: row.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <row.icon size={18} color={row.color} />
            </div>
            <span style={{ flex: 1, fontSize: 13, fontWeight: 700, color: '#1f3151', letterSpacing: '0.02em', textTransform: 'uppercase', textAlign: 'left' }}>{row.label}</span>
            <ChevronRight size={18} color="#cbd5e0" />
          </motion.button>
        ))}

          </>
        )}
      </div>


    </>
  )
}
