import { useState } from 'react'
import { Save, Shield, Bell, Database, Globe } from 'lucide-react'
import { PageHeader } from '../components/ui'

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
      <div className="flex-1">{children}</div>
    </div>
  )
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 rounded-full transition-colors duration-150 ${checked ? 'bg-primary' : 'bg-bg-border'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-150 ${checked ? 'translate-x-4' : 'translate-x-0'}`} />
    </button>
  )
}

export default function Settings() {
  const [settings, setSettings] = useState({
    platformName: 'LegalAid',
    supportEmail: 'support@legalaid.com',
    timezone: 'UTC',
    emailNotif: true,
    disputeAlert: true,
    paymentAlert: true,
    lawyerApproval: true,
    twoFactor: false,
    sessionTimeout: '30',
    autoBackup: true,
  })

  const update = (key, val) => setSettings((p) => ({ ...p, [key]: val }))
  const [saved, setSaved] = useState(false)
  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000) }

  return (
    <div className="space-y-5 max-w-2xl">
      <PageHeader title="Settings" description="Configure platform preferences and admin options" />

      <Section title="General" icon={Globe}>
        <Field label="Platform Name">
          <input value={settings.platformName} onChange={(e) => update('platformName', e.target.value)} className="input h-8 text-xs" />
        </Field>
        <Field label="Support Email">
          <input value={settings.supportEmail} onChange={(e) => update('supportEmail', e.target.value)} className="input h-8 text-xs" />
        </Field>
        <Field label="Timezone">
          <select value={settings.timezone} onChange={(e) => update('timezone', e.target.value)} className="input h-8 text-xs">
            <option value="UTC">UTC</option>
            <option value="Asia/Dhaka">Asia/Dhaka (GMT+6)</option>
            <option value="America/New_York">America/New_York</option>
            <option value="Europe/London">Europe/London</option>
          </select>
        </Field>
      </Section>

      <Section title="Notifications" icon={Bell}>
        {[
          { key: 'emailNotif', label: 'Email Notifications', desc: 'Receive email for admin actions' },
          { key: 'disputeAlert', label: 'Dispute Alerts', desc: 'Alert when a new dispute is opened' },
          { key: 'paymentAlert', label: 'Payment Alerts', desc: 'Alert when payment needs verification' },
          { key: 'lawyerApproval', label: 'Lawyer Applications', desc: 'Alert on new lawyer applications' },
        ].map(({ key, label, desc }) => (
          <Field key={key} label={label} description={desc}>
            <Toggle checked={settings[key]} onChange={(v) => update(key, v)} />
          </Field>
        ))}
      </Section>

      <Section title="Security" icon={Shield}>
        <Field label="Two-Factor Auth" description="Require 2FA for admin login">
          <Toggle checked={settings.twoFactor} onChange={(v) => update('twoFactor', v)} />
        </Field>
        <Field label="Session Timeout" description="Auto-logout after inactivity (minutes)">
          <select value={settings.sessionTimeout} onChange={(e) => update('sessionTimeout', e.target.value)} className="input h-8 text-xs w-32">
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="60">60 minutes</option>
            <option value="120">2 hours</option>
          </select>
        </Field>
      </Section>

      <Section title="Data" icon={Database}>
        <Field label="Automatic Backup" description="Schedule daily database backups">
          <Toggle checked={settings.autoBackup} onChange={(v) => update('autoBackup', v)} />
        </Field>
      </Section>

      <div className="flex justify-end">
        <button onClick={save} className="btn-primary">
          <Save size={14} />
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}
