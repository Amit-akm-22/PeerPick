import { useAppContext } from '../context/AppContext';
import { useToast } from '../hooks/useToast';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  ChevronRight, Settings, LogOut, Package,
  Users, ShieldCheck, AlertTriangle,
  Star, TrendingUp, Clock, Camera, GraduationCap
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

/* ── Stat Card ─────────────────────────────────────────────────── */
function StatCard({ value, label, icon: Icon, colorClass = 'text-ink' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 bg-white border border-ink/10 rounded-[16px] py-3 flex-1 min-w-0 shadow-sm transition-transform hover:-translate-y-0.5">
      {Icon && <Icon size={16} className={`${colorClass} opacity-80`} strokeWidth={2.5} />}
      <span className={`font-serif text-[24px] font-bold leading-none ${colorClass}`}>{value}</span>
      <span className="text-[11px] text-ink-soft font-bold tracking-wide uppercase">{label}</span>
    </div>
  );
}

/* ── Menu Row ──────────────────────────────────────────────────── */
function MenuRow({ icon: Icon, label, badge, onClick, danger = false, iconBg }) {
  return (
    <button
      onClick={onClick}
      className={`group w-full flex items-center gap-4 px-4 py-4 rounded-[14px] border transition-all duration-300 text-left
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss shadow-[0_2px_10px_rgba(0,0,0,0.01)]
        ${danger
          ? 'border-rust/10 bg-white hover:bg-rust/5 hover:border-rust/20 hover:shadow-sm'
          : 'border-ink/5 bg-white hover:bg-moss/5 hover:border-moss/20 hover:shadow-sm'
        }`}
    >
      <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${iconBg || (danger ? 'bg-rust/10' : 'bg-moss/10')}`}>
        <Icon size={20} className={danger ? 'text-rust' : 'text-moss'} strokeWidth={2} />
      </div>
      <span className={`flex-1 font-semibold text-[15px] ${danger ? 'text-rust' : 'text-ink'}`}>
        {label}
      </span>
      {badge != null && badge > 0 && (
        <span className="min-w-[24px] h-[24px] px-1.5 bg-gradient-to-r from-moss to-[#2c422f] text-white text-[12px] font-bold rounded-full flex items-center justify-center shadow-sm shadow-moss/20">
          {badge > 9 ? '9+' : badge}
        </span>
      )}
      <ChevronRight size={18} className={`shrink-0 transition-transform duration-300 group-hover:translate-x-1 ${danger ? 'text-rust/40' : 'text-ink/30'}`} strokeWidth={2.5} />
    </button>
  );
}

/* ── Main Component ─────────────────────────────────────────────── */
export default function ProfilePage() {
  const { logout, user, myListingsCounts } = useAppContext();
  const toast = useToast();
  const navigate = useNavigate();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  if (!user) return null;

  if (user.verificationStatus === 'deactivated') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center">
        <div className="w-[52px] h-[52px] bg-rust-soft border border-dashed border-rust/50 text-rust flex items-center justify-center font-serif font-bold rounded-[7px] -rotate-2 mb-4 text-xl">!</div>
        <h1 className="font-serif text-[26px] font-bold text-ink mb-2">Your account needs verification</h1>
        <p className="text-ink-soft mb-6 max-w-[320px]">
          Your verification window has ended and your account is <strong>Deactivated</strong>. Verify your college email to continue using Campus Market.
        </p>
        <button onClick={() => navigate('/verify')} className="w-full max-w-[320px] py-2.5 rounded-[7px] font-semibold bg-moss text-paper hover:bg-[#3c5940] transition-colors">
          Continue with Google — @mitsgwl.ac.in
        </button>
      </div>
    );
  }

  const handleLogout = async () => {
    setIsLogoutOpen(false);
    try {
      await logout();
    } catch (err) {
      console.error('Logout error:', err);
    }
    navigate('/login');
    toast('Logged out successfully.');
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : '?';

  // College info (only show when verified)
  const isVerified = user.verificationStatus === 'active_verified';
  const collegeParts = [user.program, user.department, user.branch, user.year ? `Year ${user.year}` : null].filter(Boolean);
  const collegeInfo = collegeParts.join(' · ');

  return (
    <div className="flex flex-col flex-1 pb-10 bg-paper/30">
      {/* ── Cover Banner ── */}
      <div className="relative w-full overflow-hidden h-36 sm:h-48 bg-[#3c5940]">
        <img 
          src="/madhav-institute-of-technology-science-gwalior-300708.webp" 
          alt="MITS Campus" 
          className="absolute inset-0 w-full h-full object-cover" 
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-white/30 to-transparent" />
      </div>

      {/* ── Profile Card + Layout ── */}
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 -mt-8 sm:-mt-10 relative z-10 lg:items-start">

          {/* ── LEFT COLUMN ── */}
          <div className="w-full lg:w-[340px] shrink-0 flex flex-col gap-5 lg:sticky lg:top-24">

            {/* Main Info Card */}
            <div className="bg-white border border-ink/10 rounded-[20px] p-5 shadow-sm relative">

              {/* Avatar */}
              <div className="flex justify-between items-start mb-4">
                <div className="relative group cursor-pointer" onClick={() => navigate('/profile/edit')}>
                  {user.profileImage && !imgError ? (
                    <img
                      src={user.profileImage}
                      alt={user.name}
                      onError={() => setImgError(true)}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-[4px] border-white shadow-sm bg-ink/5"
                    />
                  ) : (
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-[4px] border-white shadow-sm bg-gradient-to-br from-moss to-[#2c422f] flex items-center justify-center">
                      <span className="text-white text-2xl sm:text-3xl font-serif font-bold">{initial}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Camera size={24} className="text-white" />
                  </div>
                </div>

                <button
                  onClick={() => navigate('/profile/edit')}
                  className="px-4 py-2 rounded-full bg-white border border-ink/10 text-ink text-[13px] font-semibold hover:shadow-md hover:-translate-y-0.5 transition-all shadow-sm"
                >
                  Edit Profile
                </button>
              </div>

              {/* Name & Details */}
              <div className="flex flex-col gap-1">
                <h2 className="font-serif text-[26px] font-bold text-ink leading-tight tracking-tight">{user.name}</h2>
                {user.phone && (
                  <p className="text-[14px] text-ink-soft/80 font-medium">{user.phone}</p>
                )}

                {/* College info — only when verified */}
                {isVerified && collegeInfo && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <GraduationCap size={14} className="text-moss shrink-0" />
                    <p className="text-[13px] text-ink-soft font-medium leading-snug">{collegeInfo}</p>
                  </div>
                )}
              </div>

              {/* Verification Badge */}
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-ink/5">
                <Badge variant={isVerified ? 'verified' : 'unverified'}>
                  {isVerified ? 'Verified' : 'Unverified'}
                </Badge>
                {isVerified && (
                  <ShieldCheck size={16} className="text-moss drop-shadow-sm" />
                )}
              </div>

              {/* Verify nudge */}
              {!isVerified && (
                <button
                  onClick={() => navigate('/verify')}
                  className="flex items-center gap-3 mt-4 p-3.5 bg-gradient-to-r from-gold/10 to-gold/5 border border-gold/20 rounded-[12px] text-left hover:shadow-md hover:-translate-y-0.5 transition-all group"
                >
                  <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <AlertTriangle size={16} className="text-[#B07D10]" strokeWidth={2.5} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="block font-bold text-ink text-[14px] leading-tight">Verify college email</span>
                    <span className="block text-[12px] text-ink-soft mt-0.5 font-medium">Tap to verify</span>
                  </div>
                  <ChevronRight size={16} className="text-ink-soft group-hover:translate-x-1 transition-transform" />
                </button>
              )}
            </div>

            {/* Stats Row — live from context */}
            <div className="flex gap-3">
              <StatCard value={myListingsCounts.active} label="Active" icon={TrendingUp} colorClass="text-moss" />
              <StatCard value={myListingsCounts.sold}   label="Sold"   icon={Star}        colorClass="text-[#B07D10]" />
              <StatCard value={myListingsCounts.active + myListingsCounts.sold} label="Total" icon={Clock} colorClass="text-ink-soft" />
            </div>
          </div>

          {/* ── RIGHT COLUMN (Menu) ── */}
          <div className="flex-1 flex flex-col gap-6 min-w-0 pt-2 lg:pt-24">

            {/* My Activity */}
            <div className="flex flex-col gap-3">
              <p className="text-[12px] font-bold uppercase tracking-widest text-ink/40 pl-2">My Activity</p>
              <MenuRow
                icon={Package}
                label="My Listings"
                iconBg="bg-moss/10"
                onClick={() => navigate('/profile/listings')}
              />
              <MenuRow
                icon={Users}
                label="Connect Requests"
                iconBg="bg-blue-500/10"
                onClick={() => navigate('/profile/requests')}
              />
            </div>

            {/* Account */}
            <div className="flex flex-col gap-3">
              <p className="text-[12px] font-bold uppercase tracking-widest text-ink/40 pl-2">Account</p>
              <MenuRow
                icon={Settings}
                label="Settings"
                iconBg="bg-ink/5"
                onClick={() => navigate('/profile/settings')}
              />
              <MenuRow
                icon={LogOut}
                label="Log Out"
                danger
                onClick={() => setIsLogoutOpen(true)}
              />
            </div>

            {/* Footer */}
            <p className="text-[12px] text-ink/40 font-medium text-center mt-4">
              Campus Market · Non-profit · Zero commission
            </p>
          </div>
        </div>
      </div>

      {/* ── Logout Modal ── */}
      <Modal
        isOpen={isLogoutOpen}
        onClose={() => setIsLogoutOpen(false)}
        title="Log out?"
        description="You will need to sign in again to send requests or post items."
      >
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => setIsLogoutOpen(false)}
            className="flex-1 py-3 rounded-[10px] font-bold border-2 border-ink/10 text-ink hover:bg-ink/5 hover:border-ink/20 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleLogout}
            className="flex-1 py-3 rounded-[10px] font-bold bg-rust text-white shadow-md shadow-rust/20 hover:bg-[#9a4530] hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            Log Out
          </button>
        </div>
      </Modal>
    </div>
  );
}
