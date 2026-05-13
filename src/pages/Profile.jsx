import { useState } from 'react'
import { Save, User, Shield, BadgeCheck } from 'lucide-react'
import { PageHeader, StatusBadge } from '../components/ui'

const GENDER_OPTIONS = ['Male', 'Female', 'Other']

/** e.g. 15 May 2006 — date only */
function formatDateReadable(ymd) {
  if (!ymd?.trim()) return ''
  const d = ymd.includes('T')
    ? new Date(ymd)
    : new Date(`${ymd.trim()}T12:00:00`)
  if (Number.isNaN(d.getTime())) return ''
  const day = d.getDate()
  const month = d.toLocaleString('en-GB', { month: 'long' })
  const year = d.getFullYear()
  return `${day} ${month} ${year}`
}

/** e.g. 15 January 2026, 8:30 AM — day / month name / year + 12h time */
function formatDateTimeReadable(iso) {
  if (!iso?.trim()) return '—'
  const d = new Date(iso.trim())
  if (Number.isNaN(d.getTime())) return iso
  const day = d.getDate()
  const month = d.toLocaleString('en-GB', { month: 'long' })
  const year = d.getFullYear()
  const time = d.toLocaleString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
  return `${day} ${month} ${year}, ${time}`
}

function ReadOnlyDateRow({ label, description, iso }) {
  return (
    <Field label={label} description={description}>
      <p className="text-xs text-text-primary py-2 leading-relaxed">{formatDateTimeReadable(iso)}</p>
    </Field>
  )
}

function Section({ title, icon: Icon, children }) {
  return (
    <div className="card">
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-bg-border">
        <Icon size={15} className="text-primary" />
        <p className="text-sm font-medium text-text-primary">{title}</p>
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  )
}

function Field({ label, description, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-3">
      <div className="sm:w-48 flex-shrink-0">
        <p className="text-xs font-medium text-text-secondary">{label}</p>
        {description && <p className="text-[11px] text-text-muted mt-0.5">{description}</p>}
      </div>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  )
}

const selectClassName =
  'w-full max-w-[220px] min-h-[2rem] px-3 py-1.5 text-xs rounded border border-bg-border bg-bg-elevated text-text-primary shadow-sm ' +
  'focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ' +
  '[&>option]:bg-bg-surface [&>option]:text-text-primary'

export default function Profile() {
  const [profile, setProfile] = useState({
    fullName: 'Admin User',
    username: 'admin',
    email: 'admin@legalaid.com',
    phone: '',
    profilePicUrl: '',
    dateOfBirth: '',
    preferredLanguage: 'en',
    gender: 'Male',
    userCreatedAt: '2026-01-15T08:00:00.000Z',
    userUpdatedAt: '2026-05-01T12:30:00.000Z',

    newPassword: '',
    confirmPassword: '',

    refBy: '',
    status: 'PENDING',
    adminCreatedAt: '2026-01-15T08:00:00.000Z',
    adminUpdatedAt: '2026-05-01T12:30:00.000Z',
  })

  const [picLoadError, setPicLoadError] = useState(false)

  const update = (key, val) => setProfile((p) => ({ ...p, [key]: val }))
  const [saved, setSaved] = useState(false)
  const save = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const picUrl = profile.profilePicUrl?.trim()
  const showPhoto = picUrl && !picLoadError
  const dobReadable = formatDateReadable(profile.dateOfBirth)

  return (
    <div className="space-y-5 max-w-2xl">
      <PageHeader title="Profile" description="Your account matches the users and admin_profiles tables" />

      <Section title="Account" icon={User}>
        <Field
          label="Profile photo"
          description="Loaded from Cloudinary (or similar). Preview only — link is hidden once the image loads."
        >
          <div className="flex flex-col gap-3">
            <div
              className={`w-28 h-28 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 border-2 border-dashed transition-colors ${showPhoto ? 'border-bg-border border-solid bg-bg-elevated' : 'border-bg-border bg-bg-elevated/50'}`}
            >
              {showPhoto ? (
                <img
                  src={picUrl}
                  alt=""
                  className="w-full h-full object-cover"
                  onLoad={() => setPicLoadError(false)}
                  onError={() => setPicLoadError(true)}
                />
              ) : null}
            </div>
            {showPhoto ? (
              <details className="text-xs group max-w-md">
                <summary className="cursor-pointer text-text-muted hover:text-text-secondary underline underline-offset-2 list-none [&::-webkit-details-marker]:hidden">
                  Change or remove photo
                </summary>
                <div className="mt-2 space-y-1.5">
                  <input
                    type="url"
                    value={profile.profilePicUrl}
                    onChange={(e) => {
                      setPicLoadError(false)
                      update('profilePicUrl', e.target.value)
                    }}
                    className="input h-8 text-xs w-full"
                    placeholder="Cloudinary image URL"
                    autoComplete="off"
                  />
                  <p className="text-[11px] text-text-muted">Clear the field to remove the photo from your profile.</p>
                </div>
              </details>
            ) : (
              <details className="text-xs max-w-md">
                <summary className="cursor-pointer text-text-muted hover:text-text-secondary underline underline-offset-2 list-none [&::-webkit-details-marker]:hidden">
                  Add profile photo
                </summary>
                <div className="mt-2">
                  <input
                    type="url"
                    value={profile.profilePicUrl}
                    onChange={(e) => {
                      setPicLoadError(false)
                      update('profilePicUrl', e.target.value)
                    }}
                    className="input h-8 text-xs w-full"
                    placeholder="Cloudinary image URL"
                    autoComplete="off"
                  />
                </div>
              </details>
            )}
            {picUrl && picLoadError ? (
              <p className="text-xs text-status-danger">Could not load this image. Check the link or try another.</p>
            ) : null}
          </div>
        </Field>
        <Field label="Full name" description="users.full_name">
          <input value={profile.fullName} onChange={(e) => update('fullName', e.target.value)} className="input h-8 text-xs" />
        </Field>
        <Field label="Username" description="users.username">
          <input value={profile.username} onChange={(e) => update('username', e.target.value)} className="input h-8 text-xs" />
        </Field>
        <Field label="Email" description="users.email">
          <input type="email" value={profile.email} onChange={(e) => update('email', e.target.value)} className="input h-8 text-xs" />
        </Field>
        <Field label="Phone" description="users.phone">
          <input value={profile.phone} onChange={(e) => update('phone', e.target.value)} className="input h-8 text-xs" placeholder="+1 …" />
        </Field>
        <Field label="Date of birth" description="users.date_of_birth · day, month name, year">
          <div className="space-y-1.5">
            <input
              type="date"
              value={profile.dateOfBirth}
              onChange={(e) => update('dateOfBirth', e.target.value)}
              className="input h-9 text-xs max-w-[220px] text-text-primary bg-bg-elevated [color-scheme:light]"
            />
            {dobReadable ? (
              <p className="text-xs text-text-muted">
                Showing as <span className="text-text-primary font-medium">{dobReadable}</span>
              </p>
            ) : null}
          </div>
        </Field>
        <Field label="Preferred language" description="users.preferred_language">
          <input value={profile.preferredLanguage} onChange={(e) => update('preferredLanguage', e.target.value)} className="input h-8 text-xs" placeholder="e.g. en, bn" />
        </Field>
        <Field label="Gender" description="users.gender">
          <select
            value={profile.gender}
            onChange={(e) => update('gender', e.target.value)}
            className={selectClassName}
          >
            {GENDER_OPTIONS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </Field>
        <ReadOnlyDateRow label="Created at" description="users.created_at" iso={profile.userCreatedAt} />
        <ReadOnlyDateRow label="Updated at" description="users.updated_at" iso={profile.userUpdatedAt} />
      </Section>

      <Section title="Security" icon={Shield}>
        <Field label="New password" description="Updates users.password_hash on save (wire to API)">
          <input
            type="password"
            value={profile.newPassword}
            onChange={(e) => update('newPassword', e.target.value)}
            className="input h-8 text-xs"
            autoComplete="new-password"
            placeholder="Leave blank to keep current"
          />
        </Field>
        <Field label="Confirm password">
          <input
            type="password"
            value={profile.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
            className="input h-8 text-xs"
            autoComplete="new-password"
          />
        </Field>
      </Section>

      <Section title="Admin profile" icon={BadgeCheck}>
        <Field label="Referred by" description="admin_profiles.ref_by (UUID of referrer admin_profile)">
          <input value={profile.refBy} onChange={(e) => update('refBy', e.target.value)} className="input h-8 text-xs font-mono text-[11px]" placeholder="00000000-0000-0000-0000-000000000000" />
        </Field>
        <Field label="Status" description="Set by the system from admin_profiles.status">
          <div className="py-1.5">
            <StatusBadge status={profile.status.toLowerCase()} />
          </div>
        </Field>
        <ReadOnlyDateRow label="Created at" description="admin_profiles.created_at" iso={profile.adminCreatedAt} />
        <ReadOnlyDateRow label="Updated at" description="admin_profiles.updated_at" iso={profile.adminUpdatedAt} />
      </Section>

      <div className="flex justify-end">
        <button type="button" onClick={save} className="btn-primary">
          <Save size={14} />
          {saved ? 'Saved!' : 'Save changes'}
        </button>
      </div>
    </div>
  )
}
