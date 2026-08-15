import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, ShieldCheck, Mail, Lock, User, ArrowRight, Loader2, KeyRound, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../lib/auth';

export default function Register() {
  const [step, setStep] = useState('details'); // 'details' | 'otp'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  
  // 6-digit OTP state
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [demoCode, setDemoCode] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const otpInputsRef = useRef([]);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { sendOtp, verifySignupOtp } = useAuth();
  const navigate = useNavigate();

  // Password strength checks
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const strengthScore = [hasMinLength, hasUppercase, hasNumber, hasSpecial].filter(Boolean).length;

  const getStrengthLabel = () => {
    if (!password) return { label: 'Enter password', color: 'bg-slate-700', text: 'text-slate-500' };
    if (strengthScore <= 1) return { label: 'Weak', color: 'bg-rose-500', text: 'text-rose-400' };
    if (strengthScore <= 3) return { label: 'Good', color: 'bg-amber-500', text: 'text-amber-400' };
    return { label: 'Strong & Secure', color: 'bg-emerald-500', text: 'text-emerald-400' };
  };

  const strength = getStrengthLabel();

  // Countdown timer for OTP resend
  useEffect(() => {
    let interval;
    if (step === 'otp' && resendTimer > 0) {
      interval = setInterval(() => setResendTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  // Step 1: Request 6-digit verification code
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address (e.g. yourname@gmail.com).');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPw) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    setLoading(true);
    try {
      const res = await sendOtp(email, 'signup');
      setDemoCode(res.demoCode || '');
      setStep('otp');
      setResendTimer(60);
      setSuccessMsg(`A 6-digit verification code was sent to ${email}`);
    } catch (err) {
      setError(err.message || 'Failed to send verification code. Please check your email.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Handle OTP input change & paste
  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasted)) {
      const digits = pasted.split('');
      setOtp(digits);
      otpInputsRef.current[5]?.focus();
    }
  };

  // Verify OTP and complete registration
  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setError('');
    const fullOtp = otp.join('');

    if (fullOtp.length !== 6) {
      setError('Please enter all 6 digits of the verification code.');
      return;
    }

    setLoading(true);
    try {
      await verifySignupOtp(name, email, password, fullOtp);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid or expired verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (resendTimer > 0) return;
    setError('');
    setLoading(true);
    try {
      const res = await sendOtp(email, 'signup');
      setDemoCode(res.demoCode || '');
      setResendTimer(60);
      setSuccessMsg('A new 6-digit verification code has been sent!');
    } catch (err) {
      setError(err.message || 'Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060813] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden selection:bg-violet-500 selection:text-white">
      {/* Background glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[650px] h-[650px] bg-cyan-500/12 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[550px] h-[550px] bg-violet-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-fade-in my-8">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 via-indigo-600 to-cyan-400 p-[1px] shadow-lg shadow-violet-500/25 group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-[#090b17] rounded-2xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-violet-400" />
              </div>
            </div>
            <span className="heading text-3xl font-extrabold text-white tracking-tight">
              Brinexa<span className="text-violet-400">.</span>
            </span>
          </Link>
          <span className="mt-2 text-xs font-semibold px-3 py-1 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/20 flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-emerald-400" /> Better Auth • 6-Digit Email Verification
          </span>
        </div>

        {/* Main Card */}
        <div className="rounded-3xl border border-white/10 bg-[#0d1023]/80 backdrop-blur-2xl p-7 md:p-9 shadow-2xl shadow-black/60 relative">
          
          {error && (
            <div className="mb-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 p-3.5 text-xs text-rose-300 flex items-start gap-2.5 animate-shake">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <span>{error}</span>
                {error.includes('already exists') && (
                  <Link to="/login" className="block text-violet-300 underline font-semibold mt-1">
                    Click here to Sign In ➔
                  </Link>
                )}
              </div>
            </div>
          )}

          {successMsg && !error && (
            <div className="mb-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* STEP 1: Registration Details */}
          {step === 'details' ? (
            <>
              <div className="mb-6 text-center">
                <h1 className="heading text-2xl md:text-3xl font-bold text-white tracking-tight">Create Account</h1>
                <p className="text-xs md:text-sm text-slate-400 mt-1">Verify your private Gmail or email with a 6-digit code</p>
              </div>

              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="e.g. Johnathan Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-3 pl-10 pr-4 text-xs md:text-sm text-white placeholder:text-slate-600 focus:border-violet-400 focus:ring-1 focus:ring-violet-400/20 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Private Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                    <input
                      type="email"
                      placeholder="yourname@gmail.com, yourname@yahoo.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-3 pl-10 pr-4 text-xs md:text-sm text-white placeholder:text-slate-600 focus:border-violet-400 focus:ring-1 focus:ring-violet-400/20 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-slate-300">Create Strong Password</label>
                    {password && (
                      <span className={`text-[11px] font-semibold ${strength.text}`}>
                        {strength.label}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                    <input
                      type={showPw ? 'text' : 'password'}
                      placeholder="Min 8 chars with letters & numbers"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-3 pl-10 pr-11 text-xs md:text-sm text-white placeholder:text-slate-600 focus:border-violet-400 focus:ring-1 focus:ring-violet-400/20 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors p-1"
                    >
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {password && (
                    <div className="mt-2 space-y-1.5">
                      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden flex gap-1">
                        <div className={`h-full rounded-full transition-all duration-300 flex-1 ${strengthScore >= 1 ? strength.color : 'bg-transparent'}`} />
                        <div className={`h-full rounded-full transition-all duration-300 flex-1 ${strengthScore >= 2 ? strength.color : 'bg-transparent'}`} />
                        <div className={`h-full rounded-full transition-all duration-300 flex-1 ${strengthScore >= 3 ? strength.color : 'bg-transparent'}`} />
                        <div className={`h-full rounded-full transition-all duration-300 flex-1 ${strengthScore >= 4 ? strength.color : 'bg-transparent'}`} />
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-400 pt-0.5">
                        <span className={hasMinLength ? 'text-emerald-400' : 'text-slate-500'}>✓ 8+ chars</span>
                        <span className={hasUppercase ? 'text-emerald-400' : 'text-slate-500'}>✓ Uppercase</span>
                        <span className={hasNumber ? 'text-emerald-400' : 'text-slate-500'}>✓ Number</span>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                    <input
                      type={showPw ? 'text' : 'password'}
                      placeholder="Re-enter your password"
                      value={confirmPw}
                      onChange={(e) => setConfirmPw(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-3 pl-10 pr-4 text-xs md:text-sm text-white placeholder:text-slate-600 focus:border-violet-400 focus:ring-1 focus:ring-violet-400/20 outline-none transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-3 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold py-3.5 px-4 text-sm shadow-lg shadow-violet-600/30 hover:shadow-violet-600/50 transition-all duration-200 cursor-pointer disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending 6-Digit Code...</span>
                    </>
                  ) : (
                    <>
                      <span>Get 6-Digit Verification Code</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            /* STEP 2: 6-Digit OTP Verification Screen */
            <div className="animate-fade-in">
              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-2xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center mx-auto mb-3">
                  <KeyRound className="w-6 h-6 text-violet-300" />
                </div>
                <h1 className="heading text-2xl font-bold text-white tracking-tight">Verify Your Email</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Enter the 6-digit code sent to <strong className="text-white">{email}</strong>
                </p>
              </div>

              {/* Demo Code Live Hint Banner */}
              {demoCode && (
                <div className="mb-5 p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 text-center">
                  <p className="text-[10px] uppercase tracking-wider text-cyan-400 font-bold">Email Verification Code</p>
                  <p className="text-xl font-mono font-black text-white tracking-widest mt-0.5">{demoCode}</p>
                </div>
              )}

              <form onSubmit={handleVerifyAndRegister} className="space-y-6">
                {/* 6 Digit Input Boxes */}
                <div className="flex justify-center gap-2 sm:gap-3" onPaste={handleOtpPaste}>
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={el => (otpInputsRef.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpChange(index, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(index, e)}
                      autoFocus={index === 0}
                      className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-bold font-mono text-white bg-black/40 border border-white/15 rounded-xl focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.join('').length !== 6}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold py-3.5 px-4 text-sm shadow-lg shadow-emerald-600/30 transition-all duration-200 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying Code...</span>
                    </>
                  ) : (
                    <>
                      <span>Verify Code & Finish Sign Up</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              {/* Resend & Back options */}
              <div className="mt-6 flex items-center justify-between text-xs pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  ← Edit details
                </button>

                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={resendTimer > 0 || loading}
                  className={`flex items-center gap-1 font-semibold transition-colors ${
                    resendTimer > 0 ? 'text-slate-600 cursor-not-allowed' : 'text-violet-400 hover:text-violet-300'
                  }`}
                >
                  <RotateCcw size={13} />
                  <span>{resendTimer > 0 ? `Resend code (${resendTimer}s)` : 'Resend Code'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Footer link */}
          <p className="mt-6 text-center text-xs text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-violet-400 hover:text-violet-300 font-semibold underline underline-offset-4 ml-1">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
