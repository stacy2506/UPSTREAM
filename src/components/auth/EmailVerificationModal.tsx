import { useState, useEffect, useRef } from 'react';
import { X, Mail, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { api } from '../../services/api-rest';

interface EmailVerificationModalProps {
  email: string;
  onVerified: (verificationToken: string) => void;
  onCancel: () => void;
  onResend: () => Promise<void>;
}

export default function EmailVerificationModal({
  email,
  onVerified,
  onCancel,
  onResend,
}: EmailVerificationModalProps) {
  const { isDark } = useTheme();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  const [hasResent, setHasResent] = useState(false); // Track if code has been resent
  const [canResend, setCanResend] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(60);
  const [isResending, setIsResending] = useState(false);
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown for resend
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => {
        setResendCountdown(resendCountdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendCountdown]);

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    setError('');

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
    // Removed auto-submit - user must click Verify button
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    
    // Only accept 6 digits
    if (!/^\d{6}$/.test(pastedData)) {
      setError('Invalid code format. Please paste a 6-digit code.');
      return;
    }

    const digits = pastedData.split('');
    setCode(digits);
    inputRefs.current[5]?.focus();
    // Removed auto-verify - user must click Verify button
  };

  const handleVerify = async (verificationCode: string) => {
    if (verificationCode.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    if (attemptsLeft <= 0) {
      setError('Maximum attempts reached. Please request a new code.');
      return;
    }

    setIsVerifying(true);
    setError('');

    try {
      // Call API to verify code
      const data = await api.auth.verifyCode(email, verificationCode);

      if (data.valid && data.token) {
        // Success! Return the verification token
        onVerified(data.token);
      } else {
        setAttemptsLeft(prev => prev - 1);
        setError(
          attemptsLeft > 1
            ? `Invalid code. ${attemptsLeft - 1} ${attemptsLeft - 1 === 1 ? 'attempt' : 'attempts'} remaining.`
            : 'Invalid code. Last attempt!'
        );
        setCode(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (err: any) {
      setAttemptsLeft(prev => prev - 1);
      setError(err.message || 'Verification failed. Please try again.');
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setError('');
    
    try {
      await onResend();
      setCanResend(false);
      setResendCountdown(60);
      setAttemptsLeft(3);
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      setHasResent(true); // Mark that the code has been resent
    } catch (err: any) {
      setError(err.message || 'Failed to resend code');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className={`w-full max-w-md rounded-2xl shadow-2xl overflow-hidden ${
          isDark ? 'bg-neutral-900' : 'bg-white'
        }`}
        style={{ 
          animation: 'slideUp 0.3s ease-out',
        }}
      >
        {/* Header */}
        <div className={`px-6 py-5 border-b ${
          isDark ? 'border-neutral-800' : 'border-neutral-200'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${
                isDark ? 'bg-neutral-800' : 'bg-neutral-100'
              }`}>
                <Mail className={`w-5 h-5 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`} />
              </div>
              <div>
                <h2 className={`font-semibold ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  Verify Your Email
                </h2>
                <p className={`text-xs mt-0.5 ${
                  isDark ? 'text-neutral-500' : 'text-neutral-600'
                }`}>
                  We sent a code to {email}
                </p>
              </div>
            </div>
            <button
              onClick={onCancel}
              disabled={isVerifying}
              className={`p-1.5 rounded-lg transition-colors ${
                isDark
                  ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white'
                  : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
              } disabled:opacity-50`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          <p className={`text-sm text-center mb-6 ${
            isDark ? 'text-neutral-400' : 'text-neutral-600'
          }`}>
            Enter the 6-digit verification code
          </p>

          {/* Code Input */}
          <div className="flex gap-2 justify-center mb-6">
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={index === 0 ? handlePaste : undefined}
                disabled={isVerifying || attemptsLeft <= 0}
                className={`w-12 h-14 text-center text-2xl font-semibold rounded-lg border-2 transition-all focus:outline-none focus:scale-105 ${
                  isDark
                    ? 'bg-neutral-800 border-neutral-700 text-white focus:border-white'
                    : 'bg-white border-neutral-300 text-neutral-900 focus:border-neutral-900'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              />
            ))}
          </div>

          {/* Error Message */}
          {error && (
            <div className={`flex items-start gap-2 p-3 mb-4 rounded-lg text-sm ${
              attemptsLeft <= 0
                ? isDark
                  ? 'bg-red-950/30 text-red-400'
                  : 'bg-red-50 text-red-600'
                : isDark
                  ? 'bg-orange-950/30 text-orange-400'
                  : 'bg-orange-50 text-orange-600'
            }`}>
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Attempts Left */}
          {attemptsLeft > 0 && attemptsLeft < 3 && !error && (
            <div className={`text-xs text-center mb-4 ${
              isDark ? 'text-neutral-500' : 'text-neutral-600'
            }`}>
              {attemptsLeft} {attemptsLeft === 1 ? 'attempt' : 'attempts'} remaining
            </div>
          )}

          {/* Verify Button */}
          <button
            onClick={() => handleVerify(code.join(''))}
            disabled={code.some(d => !d) || isVerifying || attemptsLeft <= 0}
            className={`w-full py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
              code.every(d => d) && attemptsLeft > 0
                ? isDark
                  ? 'bg-white text-black hover:bg-neutral-200'
                  : 'bg-neutral-900 text-white hover:bg-neutral-800'
                : isDark
                  ? 'bg-neutral-800 text-neutral-600 cursor-not-allowed'
                  : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
            }`}
          >
            {isVerifying ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Verify Email</span>
              </>
            )}
          </button>

          {/* Resend Code */}
          <div className="mt-4 text-center">
            {canResend && !hasResent ? (
              <button
                onClick={handleResend}
                disabled={isResending}
                className={`text-sm font-medium transition-colors ${
                  isDark
                    ? 'text-white hover:text-neutral-300'
                    : 'text-neutral-900 hover:text-neutral-700'
                } disabled:opacity-50`}
              >
                {isResending ? 'Sending...' : 'Resend Code'}
              </button>
            ) : hasResent ? (
              <p className={`text-sm ${
                isDark ? 'text-neutral-500' : 'text-neutral-600'
              }`}>
                Code resent! Check your email.
              </p>
            ) : (
              <p className={`text-sm ${
                isDark ? 'text-neutral-500' : 'text-neutral-600'
              }`}>
                Resend code in {resendCountdown}s
              </p>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}