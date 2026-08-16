import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';
import TopBar from '../../components/layout/TopBar';
import Modal from '../../components/ui/Modal';
import { Bell, Shield, FileText, Lock, Trash2, ChevronRight, Info, Loader2 } from 'lucide-react';
import { userService } from '../../services/index';
import { useAppContext } from '../../context/AppContext';

const NOTIF_KEY = 'campus_market_notif_prefs';

function loadNotifPrefs() {
  try {
    const raw = localStorage.getItem(NOTIF_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { requests: true, approvals: true, updates: false };
}

function Toggle({ checked, onChange, id }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{ backgroundColor: checked ? '#4A6B4D' : '#e5e7eb' }}
      className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none"
    >
      <span
        aria-hidden="true"
        style={{ transform: checked ? 'translateX(20px)' : 'translateX(0)' }}
        className="pointer-events-none inline-block h-6 w-6 rounded-full bg-white shadow ring-0 transition-transform duration-200 ease-in-out"
      />
    </button>
  );
}

/* ── Settings Row ──────────────────────────────────────────────── */
function SettingRow({ icon: Icon, iconBg = 'bg-moss-soft', iconColor = 'text-moss', title, desc, toggle, checked, onToggle, onClick, danger = false }) {
  return (
    <div
      className={`flex items-center gap-3.5 px-4 py-3.5 transition-colors
        ${onClick ? 'cursor-pointer hover:bg-ink-faint/60 active:bg-ink-faint' : ''}
        ${danger ? 'hover:bg-rust/5' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
    >
      <span className={`w-9 h-9 rounded-[9px] flex items-center justify-center shrink-0 ${iconBg}`}>
        <Icon size={17} className={danger ? 'text-rust' : iconColor} strokeWidth={2} />
      </span>
      <div className="flex-1 min-w-0">
        <p className={`font-semibold text-[14px] leading-tight ${danger ? 'text-rust' : 'text-ink'}`}>{title}</p>
        {desc && <p className="text-[12px] text-ink-soft mt-0.5 leading-snug">{desc}</p>}
      </div>
      {toggle && <Toggle checked={checked} onChange={onToggle} />}
      {onClick && !toggle && (
        <ChevronRight size={16} className={danger ? 'text-rust/50' : 'text-ink-soft'} />
      )}
    </div>
  );
}

/* ── Section Card ──────────────────────────────────────────────── */
function Section({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-soft px-1 mb-0.5">{label}</p>
      )}
      <div className="bg-white border border-ink-faint rounded-xl overflow-hidden divide-y divide-ink-faint">
        {children}
      </div>
    </div>
  );
}

/* ── Page ──────────────────────────────────────────────────────── */
export default function SettingsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { logout } = useAppContext();

  // Notification prefs — persisted in localStorage
  const [notifPrefs, setNotifPrefs] = useState(() => loadNotifPrefs());

  const updatePref = (key, value) => {
    const next = { ...notifPrefs, [key]: value };
    setNotifPrefs(next);
    try { localStorage.setItem(NOTIF_KEY, JSON.stringify(next)); } catch {}
  };

  // Delete account modal
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting]       = useState(false);

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await userService.deleteAccount();
      await logout();
      navigate('/login');
      toast('Your account has been deleted.');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to delete account. Try again.');
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 pb-8 bg-paper min-h-screen">
      <TopBar title="Settings" showBack onBack={() => navigate('/profile')} />

      <div className="flex flex-col gap-5 p-4 max-w-xl mx-auto w-full">

        {/* Notifications */}
        <Section label="Notifications">
          <SettingRow
            icon={Bell}
            iconBg="bg-[#fff8ed]"
            iconColor="text-[#D9A441]"
            title="New Connect Requests"
            desc="New requests and approvals"
            toggle
            checked={notifPrefs.requests}
            onToggle={v => updatePref('requests', v)}
          />
          <SettingRow
            icon={Bell}
            iconBg="bg-[#fff8ed]"
            iconColor="text-[#D9A441]"
            title="Request Approvals"
            desc="When a seller approves your request"
            toggle
            checked={notifPrefs.approvals}
            onToggle={v => updatePref('approvals', v)}
          />
          <SettingRow
            icon={Info}
            iconBg="bg-[#eef4ee]"
            iconColor="text-moss"
            title="App Updates"
            desc="New features and announcements"
            toggle
            checked={notifPrefs.updates}
            onToggle={v => updatePref('updates', v)}
          />
        </Section>

        {/* Privacy & Legal */}
        <Section label="Privacy & Legal">
          <SettingRow
            icon={FileText}
            iconBg="bg-ink-faint"
            iconColor="text-ink-soft"
            title="Terms of Service"
            onClick={() => toast('Terms of Service — coming soon.')}
          />
          <SettingRow
            icon={Lock}
            iconBg="bg-ink-faint"
            iconColor="text-ink-soft"
            title="Privacy Policy"
            onClick={() => toast('Privacy Policy — coming soon.')}
          />
          <SettingRow
            icon={Shield}
            iconBg="bg-ink-faint"
            iconColor="text-ink-soft"
            title="About Campus Market"
            desc="Non-profit · Zero commission · Students only"
            onClick={() => toast('Campus Market v1.0.0')}
          />
        </Section>

        {/* Danger zone */}
        <Section label="Danger Zone">
          <SettingRow
            icon={Trash2}
            iconBg="bg-rust-soft"
            title="Delete Account"
            desc="Permanently remove your account and all listings"
            danger
            onClick={() => setDeleteModal(true)}
          />
        </Section>

        {/* Footer */}
        <div className="flex flex-col items-center gap-1 mt-2">
          <p className="text-[12px] text-ink-soft/70">Campus Market · v1.0.0</p>
          <p className="text-[11px] text-ink-soft/50">Non-profit · Zero commission · Students only</p>
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      <Modal
        isOpen={deleteModal}
        onClose={() => { if (!deleting) setDeleteModal(false); }}
        title="Delete Account?"
        description="Are you sure you want to delete your account? This will permanently remove your profile, all your listings, and all connect requests. This action cannot be undone."
      >
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => setDeleteModal(false)}
            disabled={deleting}
            className="flex-1 py-3 rounded-[10px] font-bold border-2 border-ink/10 text-ink hover:bg-ink/5 transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteConfirm}
            disabled={deleting}
            className="flex-1 py-3 rounded-[10px] font-bold bg-rust text-white shadow-md shadow-rust/20 hover:bg-[#9a4530] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {deleting ? <><Loader2 size={16} className="animate-spin" /> Deleting…</> : 'Delete Account'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
