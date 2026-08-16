import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../hooks/useToast';
import TopBar from '../components/layout/TopBar';
import Badge from '../components/ui/Badge';
import { authService } from '../services';
import { ShieldCheck, Mail } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';

export default function VerifyPage() {
  const navigate = useNavigate();
  const { user, setUser } = useAppContext();
  const toast = useToast();

  const collegeDomain = import.meta.env.VITE_COLLEGE_DOMAIN || 'mitsgwalior.in';

  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  /* ── Verify Google Credential ── */
  const handleGoogleVerify = async (credentialResponse) => {
    setLoading(true);
    try {
      const res = await authService.verifyCollegeGoogle(credentialResponse.credential);
      setVerified(true);
      setUser(res.data.data); // Update context with fresh user data
      toast('Email verified! Welcome to Campus Market ✓');
      setTimeout(() => navigate(-1), 1500);
    } catch (err) {
      toast(err.response?.data?.message || err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  /* ── Success state ── */
  if (verified) {
    return (
      <div className="flex flex-col flex-1 pb-4">
        <TopBar title="Verify Email" showBack onBack={() => navigate(-1)} />
        <div className="flex flex-col items-center justify-center flex-1 px-6 text-center gap-5 py-16">
          <div className="w-16 h-16 rounded-full bg-moss-soft flex items-center justify-center">
            <ShieldCheck size={32} className="text-moss" strokeWidth={2} />
          </div>
          <div>
            <h2 className="font-serif text-[22px] font-bold text-ink mb-2">Verification complete!</h2>
            <p className="text-ink-soft text-[14px]">
              Your college email has been verified.
            </p>
          </div>
          <Badge variant="verified">Verified Student</Badge>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 pb-4">
      <TopBar title="Verify Email" showBack onBack={() => navigate(-1)} />

      <div className="px-5 py-8 max-w-sm mx-auto w-full flex flex-col h-full">

        {/* Icon */}
        <div className="w-12 h-12 rounded-xl bg-moss-soft flex items-center justify-center mb-5">
          <Mail size={22} className="text-moss" strokeWidth={2} />
        </div>

        <h1 className="font-serif text-[26px] font-bold text-ink mb-2 leading-tight">
          Verify you're a student
        </h1>
        <p className="text-ink-soft mb-5 text-[14px] leading-relaxed">
          Sign in with your official college Google account (ending in <strong>@{collegeDomain}</strong>) to prove you belong here.
        </p>

        {/* Status badges */}
        <div className="flex gap-2 mb-8 flex-wrap">
          <Badge variant={user.verificationStatus === 'active_verified' ? 'verified' : 'unverified'}>
            {user.verificationStatus === 'active_verified' ? 'Verified' : 'Unverified'}
          </Badge>
        </div>

        {/* ── Google Sign In for Verification ── */}
        <div className="flex flex-col gap-4">
          <label className="block text-[13px] font-semibold text-ink mb-1.5">Sign in with your college email</label>
          {loading ? (
            <div className="flex items-center justify-center py-4 text-ink-soft text-sm">
              <span className="w-4 h-4 border-2 border-moss/40 border-t-moss rounded-full animate-spin mr-2" />
              Verifying...
            </div>
          ) : (
            <div className="w-full relative [&_iframe]:!w-full [&>div]:!w-full flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleVerify}
                onError={() => {
                  toast('Google verification failed. Please try again.');
                }}
                useOneTap={false}
                shape="rectangular"
                theme="outline"
                text="continue_with"
                size="large"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
