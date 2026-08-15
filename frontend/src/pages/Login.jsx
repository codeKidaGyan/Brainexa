import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, ShieldCheck, Mail, Lock, ArrowRight, Loader2, KeyRound, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../lib/auth';

export default function Login() {
  const [activeTab, setActiveTab] = useState('password'); // 'password' | 'otp'
  const [otpStep, setOtpStep] = useState('request'); // 'request' | 'verify'

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  // OTP states
  const [otpEmail, setOtpEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [demoCode, setDemoCode] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const otpInputsRef = useRef([]);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, sendOtp, verifyLoginOtp } = useAuth();
  const navigate = useNavigate();

  // OTP Resend Timer
  useEffect(() => {
    let interval;
    if (activeTab === 'otp' && otpStep === 'verify' && resendTimer > 0) {
      interval = setInterval(() => setResendTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [activeTab, otpStep, resendTimer]);

  // Direct Password Login (No code required for returning users)
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid email or password. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // OTP Login: Request Code
  const handleRequestLoginOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (!otpEmail.includes('@') || !otpEmail.includes('.')) {
      setError('Please enter a valid Gmail / email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await sendOtp(otpEmail, 'login_otp');
      setDemoCode(res.demoCode || '');
      setOtpStep('verify');
      setResendTimer(60);
      setSuccessMsg(`A 6-digit login code has been sent to ${otpEmail}`);
    } catch (err) {
      setError(err.message || 'Failed to send login code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP digit changes
  const handleOtpDigitChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...otpDigits];
    newDigits[index] = value.slice(-1);
    setOtpDigits(newDigits);

    if (value && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasted)) {
      setOtpDigits(pasted.split(''));
      otpInputsRef.current[5]?.focus();
    }
  };

  // OTP Login: Verify Code
  const handleVerifyLoginOtp = async (e) => {
    e.preventDefault();
    setError('');
    const code = otpDigits.join('');

    if (code.length !== 6) {
      setError('Please enter all 6 digits of your login code.');
      return;
    }

    setLoading(true);
    try {
      await verifyLoginOtp(otpEmail, code, 'gmail_otp');
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid or expired login code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendLoginOtp = async () => {
    if (resendTimer > 0) return;
    setError('');
    setLoading(true);
    try {
      const res = await sendOtp(otpEmail, 'login_otp');
      setDemoCode(res.demoCode || '');
      setResendTimer(60);
      setSuccessMsg('A new 6-digit code has been sent to your Gmail!');
    } catch (err) {
      setError(err.message || 'Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060813] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden selection:bg-violet-500 selection:text-white">
      {/* Background radial glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[650px] h-[650px] bg-violet-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[550px] h-[550px] bg-cyan-500/12 rounded-full blur-[140px] pointer-events-none" />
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
            <ShieldCheck size={13} className="text-emerald-400" /> Better Auth • Self-Hosted & Secure
          </span>
        </div>

        {/* Main Card */}
        <div className="rounded-3xl border border-white/10 bg-[#0d1023]/80 backdrop-blur-2xl p-7 md:p-9 shadow-2xl shadow-black/60 relative">
          
          {/* Method Tabs */}
          <div className="flex bg-black/40 p-1 rounded-2xl border border-white/10 mb-6">
            <button
              type="button"
              onClick={() => { setActiveTab('password'); setError(''); setSuccessMsg(''); }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'password'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Password Sign In
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('otp'); setError(''); setSuccessMsg(''); }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'otp'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Gmail 6-Digit Code
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 p-3.5 text-xs text-rose-300 flex items-start gap-2.5 animate-shake">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <span>{error}</span>
                {(error.includes('sign up') || error.includes('not found') || error.includes('No account')) && (
                  <Link to="/register" className="block text-violet-300 underline font-semibold mt-1">
                    Click here to create a new account ➔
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

          {/* TAB 1: Direct Password Sign In (No code needed) */}
          {activeTab === 'password' && (
            <div className="animate-fade-in">
              <div className="mb-6 text-center">
                <h1 className="heading text-2xl font-bold text-white tracking-tight">Sign In to Brinexa</h1>
                <p className="text-xs text-slate-400 mt-1">Direct sign in with your email and password</p>
              </div>

              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Email address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                    <input
                      type="email"
                      placeholder="yourname@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-3 pl-10 pr-4 text-xs md:text-sm text-white placeholder:text-slate-600 focus:border-violet-400 focus:ring-1 focus:ring-violet-400/20 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-slate-300">Password</label>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                    <input
                      type={showPw ? 'text' : 'password'}
                      placeholder="Enter your password"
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
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold py-3.5 px-4 text-sm shadow-lg shadow-violet-600/30 hover:shadow-violet-600/50 transition-all duration-200 cursor-pointer disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In with Password</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              {/* Passwordless Alternative Link */}
              <div className="mt-5 text-center">
                <button
                  type="button"
                  onClick={() => { setActiveTab('otp'); setError(''); }}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
                >
                  ✉️ Prefer a 6-digit code to Gmail instead? Click here
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: 6-Digit Code to Gmail / Google / GitHub */}
          {activeTab === 'otp' && (
            <div className="animate-fade-in">
              {otpStep === 'request' ? (
                <>
                  <div className="mb-6 text-center">
                    <h1 className="heading text-2xl font-bold text-white tracking-tight">Get Code to Gmail</h1>
                    <p className="text-xs text-slate-400 mt-1">Receive a 6-digit one-time code to sign in instantly</p>
                  </div>

                  <form onSubmit={handleRequestLoginOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">Gmail / Account Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                        <input
                          type="email"
                          placeholder="yourname@gmail.com"
                          value={otpEmail}
                          onChange={(e) => setOtpEmail(e.target.value)}
                          required
                          className="w-full rounded-xl border border-white/10 bg-black/30 py-3 pl-10 pr-4 text-xs md:text-sm text-white placeholder:text-slate-600 focus:border-violet-400 focus:ring-1 focus:ring-violet-400/20 outline-none transition-all"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold py-3.5 px-4 text-sm shadow-lg shadow-cyan-600/30 transition-all duration-200 cursor-pointer disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Sending 6-Digit Code...</span>
                        </>
                      ) : (
                        <>
                          <KeyRound size={16} />
                          <span>Send 6-Digit Code to Gmail</span>
                          <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  </form>
                </>
              ) : (
                /* OTP Verify Step */
                <div className="animate-fade-in">
                  <div className="text-center mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center mx-auto mb-3">
                      <KeyRound className="w-6 h-6 text-cyan-300" />
                    </div>
                    <h1 className="heading text-2xl font-bold text-white tracking-tight">Enter 6-Digit Code</h1>
                    <p className="text-xs text-slate-400 mt-1">
                      Check your inbox at <strong className="text-white">{otpEmail}</strong>
                    </p>
                  </div>

                  {/* Demo Code Live Hint */}
                  {demoCode && (
                    <div className="mb-5 p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 text-center">
                      <p className="text-[10px] uppercase tracking-wider text-cyan-400 font-bold">Gmail Login Code</p>
                      <p className="text-xl font-mono font-black text-white tracking-widest mt-0.5">{demoCode}</p>
                    </div>
                  )}

                  <form onSubmit={handleVerifyLoginOtp} className="space-y-6">
                    <div className="flex justify-center gap-2 sm:gap-3" onPaste={handleOtpPaste}>
                      {otpDigits.map((digit, index) => (
                        <input
                          key={index}
                          ref={el => (otpInputsRef.current[index] = el)}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={e => handleOtpDigitChange(index, e.target.value)}
                          onKeyDown={e => handleOtpKeyDown(index, e)}
                          autoFocus={index === 0}
                          className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-bold font-mono text-white bg-black/40 border border-white/15 rounded-xl focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                        />
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={loading || otpDigits.join('').length !== 6}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold py-3.5 px-4 text-sm shadow-lg shadow-cyan-600/30 transition-all duration-200 cursor-pointer disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Verifying & Signing In...</span>
                        </>
                      ) : (
                        <>
                          <span>Verify & Sign In</span>
                          <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  </form>

                  {/* Resend & Change email */}
                  <div className="mt-6 flex items-center justify-between text-xs pt-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setOtpStep('request')}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      ← Change email
                    </button>

                    <button
                      type="button"
                      onClick={handleResendLoginOtp}
                      disabled={resendTimer > 0 || loading}
                      className={`flex items-center gap-1 font-semibold transition-colors ${
                        resendTimer > 0 ? 'text-slate-600 cursor-not-allowed' : 'text-cyan-400 hover:text-cyan-300'
                      }`}
                    >
                      <RotateCcw size={13} />
                      <span>{resendTimer > 0 ? `Resend (${resendTimer}s)` : 'Resend Code'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Footer link */}
          <p className="mt-6 text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-violet-400 hover:text-violet-300 font-semibold underline underline-offset-4 ml-1">
              Create free account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
