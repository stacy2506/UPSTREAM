import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Mail, Lock, Eye, EyeOff, CheckCircle2, XCircle, AlertCircle, Loader2, Github } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { UserProfile } from '../../types/user';
import { generateRandomUsername } from '../../utils/username-generator';
import { validateEmail, validatePassword } from '../../utils/validation';
import { storage } from '../../utils/storage';
import EmailVerificationModal from './EmailVerificationModal';
import PasswordStrengthChecklist from './PasswordStrengthChecklist';
import { authAPI } from '../../services/api-rest';
import APP_CONFIG from '../../config/app.config';

interface AuthPageProps {
  onAuth: (user: UserProfile) => void;
}

export default function AuthPage({ onAuth }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showVerification, setShowVerification] = useState(false);
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const emailValidation = validateEmail(email);
  const passwordValidation = validatePassword(password);

  // Logging utility
  const log = (level: 'info' | 'error' | 'warn', message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [AUTH] [${level.toUpperCase()}] ${message}`;
    
    if (data) {
      console[level](logMessage, data);
    } else {
      console[level](logMessage);
    }
  };

  // GitHub OAuth Handler
  const handleGitHubLogin = async () => {
    log('info', 'GitHub OAuth initiated');
    setIsLoading(true);
    setError('');

    try {
      // Step 1: Get GitHub OAuth URL from backend
      log('info', 'Requesting GitHub OAuth URL...');
      const { authUrl } = await authAPI.getGitHubAuthUrl();
      
      log('info', 'Redirecting to GitHub...', { authUrl });
      
      // Step 2: Redirect to GitHub (in real implementation)
      // window.location.href = authUrl;
      
      // For demo: Simulate GitHub OAuth flow
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Step 3: Simulate callback with code
      const mockCode = 'gh_mock_' + Math.random().toString(36).substring(7);
      log('info', 'GitHub callback received', { code: mockCode });
      
      // Step 4: Exchange code for user profile
      const response = await authAPI.loginWithGitHub(mockCode);
      log('info', 'GitHub OAuth successful', { 
        username: response.user.username,
        email: response.user.email 
      });
      
      const userProfile: UserProfile = {
        username: response.user.username,
        email: response.user.email || '',
        emailVerified: true,
        bio: '',
        interests: [],
        joinedDate: new Date().toISOString(),
        country: 'United States',
        countryCode: 'US',
      };

      storage.setUser(userProfile);
      if (response.token) {
        localStorage.setItem('authToken', response.token);
      }
      
      setSuccess('GitHub login successful! Redirecting...');
      
      setTimeout(() => {
        onAuth(userProfile);
        navigate('/rooms');
      }, 500);
    } catch (err: any) {
      const errorMessage = err.message || 'GitHub login failed. Please try again.';
      setError(errorMessage);
      log('error', 'GitHub OAuth failed', { error: errorMessage, originalError: err });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    log('info', 'Login attempt started', { email });

    try {
      // Validate inputs
      if (!email.trim() || !password.trim()) {
        throw new Error('Please enter email and password');
      }

      log('info', 'Calling login API...');

      // Call login API (currently using dummy data)
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const username = generateRandomUsername();
      const userProfile: UserProfile = {
        username,
        email: email,
        emailVerified: true,
        bio: '',
        interests: [],
        joinedDate: new Date().toISOString(),
        country: 'United States',
        countryCode: 'US',
      };

      storage.setUser(userProfile);
      log('info', 'Login successful', { username });
      
      setSuccess('Login successful! Redirecting...');
      
      setTimeout(() => {
        onAuth(userProfile);
        navigate('/rooms');
      }, 300);
    } catch (err: any) {
      const errorMessage = err.message || 'Login failed. Please try again.';
      setError(errorMessage);
      log('error', 'Login failed', { error: errorMessage, originalError: err });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    log('info', 'Signup attempt started', { email });

    // Step 1: Validate email
    if (!emailValidation.valid) {
      const errorMsg = emailValidation.message;
      setError(errorMsg);
      log('warn', 'Email validation failed', { email, reason: errorMsg });
      return;
    }

    // Step 2: Validate password
    if (!passwordValidation.valid) {
      const errorMsg = passwordValidation.message;
      setError(errorMsg);
      log('warn', 'Password validation failed', { reason: errorMsg });
      return;
    }

    // Step 3: Confirm password match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      log('warn', 'Password confirmation mismatch');
      return;
    }

    setIsLoading(true);

    try {
      log('info', 'Sending verification code to email...', { email });

      // Step 4: Send verification code to backend
      await authAPI.auth.sendVerificationCode(email);
      
      log('info', 'Verification code sent successfully (200 OK)');
      
      setSuccess('Verification code sent to your email!');
      setIsLoading(false);
      
      // Step 5: Show verification modal
      log('info', 'Opening email verification modal');
      setShowVerification(true);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to send verification code. Please try again.';
      setError(errorMessage);
      log('error', 'Failed to send verification code', { 
        error: errorMessage, 
        originalError: err,
        email 
      });
      setIsLoading(false);
    }
  };

  // Step 6: Handle verified email
  const handleEmailVerified = async (verificationToken: string) => {
    log('info', 'Email verification successful, creating account...', { 
      email,
      tokenLength: verificationToken.length 
    });

    setShowVerification(false);
    setIsLoading(true);
    setError('');

    try {
      // Step 7: Register user with verification token
      log('info', 'Calling registration API with verification token...');
      
      const response = await authAPI.auth.register(email, verificationToken);
      
      log('info', 'Account created successfully', { 
        username: response.user.username,
        userId: response.user.id 
      });
      
      setSuccess('Account created successfully! Logging you in...');
      
      // Step 8: Auto-login user with JWT
      const userProfile: UserProfile = {
        username: response.user.username,
        email: response.user.email,
        emailVerified: true,
        bio: '',
        interests: [],
        joinedDate: new Date().toISOString(),
        country: 'United States',
        countryCode: 'US',
      };

      storage.setUser(userProfile);
      storage.setAccessToken(response.accessToken);

      log('info', 'Auto-login with JWT successful');
      
      // Step 9: Navigate to rooms
      setTimeout(() => {
        onAuth(userProfile);
        log('info', 'Redirecting to rooms page');
        navigate('/rooms');
      }, 500);
    } catch (err: any) {
      const errorMessage = err.message || 'Account creation failed. Please try again.';
      setError(errorMessage);
      setShowVerification(false);
      log('error', 'Account creation failed', { 
        error: errorMessage, 
        originalError: err,
        email 
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle resend verification code
  const handleResendCode = async () => {
    log('info', 'Resending verification code...', { email });
    try {
      await authAPI.auth.sendVerificationCode(email);
      log('info', 'Verification code resent successfully');
    } catch (err: any) {
      log('error', 'Failed to resend verification code', { error: err.message });
      throw err;
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-colors duration-500 ${
      isDark 
        ? 'bg-gradient-to-br from-black to-neutral-950' 
        : 'bg-gradient-to-br from-neutral-50 to-neutral-100'
    }`}>
      {/* Auth Card */}
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <MessageSquare className={`w-10 h-10 transition-colors duration-500 ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`} />
            <span className={`text-2xl font-bold transition-colors duration-500 ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}>
              {APP_CONFIG.APP_METADATA.NAME}
            </span>
          </div>
          <p className={`text-sm transition-colors duration-500 ${
            isDark ? 'text-neutral-400' : 'text-neutral-600'
          }`}>
            {isLogin ? 'Welcome back!' : 'Join the community'}
          </p>
        </div>

        {/* Form Card */}
        <div className={`rounded-2xl p-8 shadow-2xl transition-all duration-500 ${
          isDark 
            ? 'bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800' 
            : 'bg-gradient-to-b from-white to-neutral-50 border border-neutral-200'
        }`}>
          {/* GitHub OAuth Button */}
          {APP_CONFIG.FEATURES.GITHUB_AUTH && (
            <div className="mb-6">
              <button
                type="button"
                onClick={handleGitHubLogin}
                disabled={isLoading}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-500 flex items-center justify-center gap-3 border ${
                  isDark
                    ? 'bg-neutral-800 border-neutral-700 text-white hover:bg-neutral-700'
                    : 'bg-white border-neutral-300 text-neutral-900 hover:bg-neutral-50'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <Github className="w-5 h-5" />
                <span>{isLogin ? 'Continue with GitHub' : 'Sign up with GitHub'}</span>
              </button>

              {/* Divider */}
              <div className="relative my-6">
                <div className={`absolute inset-0 flex items-center ${
                  isDark ? 'text-neutral-700' : 'text-neutral-300'
                }`}>
                  <div className="w-full border-t"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className={`px-4 ${
                    isDark ? 'bg-neutral-900 text-neutral-500' : 'bg-white text-neutral-600'
                  }`}>
                    Or continue with email
                  </span>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={isLogin ? handleLogin : handleSignup} className="space-y-5">
            {/* Email Field */}
            <div>
              <label className={`block text-sm font-medium mb-2 transition-colors duration-500 ${
                isDark ? 'text-neutral-200' : 'text-neutral-700'
              }`}>
                Email
              </label>
              <div className="relative">
                <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-500 ${
                  isDark ? 'text-neutral-500' : 'text-neutral-400'
                }`} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={isLoading}
                  className={`w-full pl-11 pr-4 py-3 rounded-lg border transition-all duration-500 focus:outline-none focus:ring-2 ${
                    isDark
                      ? 'bg-neutral-800 border-neutral-700 text-white placeholder-neutral-500 focus:ring-white focus:border-white'
                      : 'bg-white border-neutral-300 text-neutral-900 placeholder-neutral-400 focus:ring-neutral-900 focus:border-neutral-900'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                />
                {email && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {emailValidation.valid ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                )}
              </div>
              {email && !emailValidation.valid && (
                <p className="text-xs text-red-500 mt-1">{emailValidation.message}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label className={`block text-sm font-medium mb-2 transition-colors duration-500 ${
                isDark ? 'text-neutral-200' : 'text-neutral-700'
              }`}>
                Password
              </label>
              <div className="relative">
                <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-500 ${
                  isDark ? 'text-neutral-500' : 'text-neutral-400'
                }`} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isLoading}
                  className={`w-full pl-11 pr-11 py-3 rounded-lg border transition-all duration-500 focus:outline-none focus:ring-2 ${
                    isDark
                      ? 'bg-neutral-800 border-neutral-700 text-white placeholder-neutral-500 focus:ring-white focus:border-white'
                      : 'bg-white border-neutral-300 text-neutral-900 placeholder-neutral-400 focus:ring-neutral-900 focus:border-neutral-900'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-500 ${
                    isDark ? 'text-neutral-500 hover:text-white' : 'text-neutral-400 hover:text-neutral-900'
                  }`}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Confirm Password (Sign Up Only) */}
            {!isLogin && (
              <>
                <div>
                  <label className={`block text-sm font-medium mb-2 transition-colors duration-500 ${
                    isDark ? 'text-neutral-200' : 'text-neutral-700'
                  }`}>
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-500 ${
                      isDark ? 'text-neutral-500' : 'text-neutral-400'
                    }`} />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      disabled={isLoading}
                      className={`w-full pl-11 pr-11 py-3 rounded-lg border transition-all duration-500 focus:outline-none focus:ring-2 ${
                        isDark
                          ? 'bg-neutral-800 border-neutral-700 text-white placeholder-neutral-500 focus:ring-white focus:border-white'
                          : 'bg-white border-neutral-300 text-neutral-900 placeholder-neutral-400 focus:ring-neutral-900 focus:border-neutral-900'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-500 ${
                        isDark ? 'text-neutral-500 hover:text-white' : 'text-neutral-400 hover:text-neutral-900'
                      }`}
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {confirmPassword && password !== confirmPassword && (
                    <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                  )}
                </div>

                {/* Password Strength */}
                {password && <PasswordStrengthChecklist password={password} />}
              </>
            )}

            {/* Error Message */}
            {error && (
              <div className={`flex items-start gap-2 p-3 rounded-lg text-sm ${
                isDark
                  ? 'bg-red-950/30 text-red-400 border border-red-900'
                  : 'bg-red-50 text-red-600 border border-red-200'
              }`}>
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className={`flex items-start gap-2 p-3 rounded-lg text-sm ${
                isDark
                  ? 'bg-green-950/30 text-green-400 border border-green-900'
                  : 'bg-green-50 text-green-600 border border-green-200'
              }`}>
                <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-lg font-medium transition-all duration-500 flex items-center justify-center gap-2 ${
                isDark
                  ? 'bg-white text-black hover:bg-neutral-200 disabled:bg-neutral-800 disabled:text-neutral-600'
                  : 'bg-neutral-900 text-white hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400'
              } disabled:cursor-not-allowed`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isLogin ? 'Logging in...' : 'Creating account...'}</span>
                </>
              ) : (
                <span>{isLogin ? 'Login' : 'Create Account'}</span>
              )}
            </button>
          </form>

          {/* Toggle Login/Signup */}
          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setSuccess('');
                setPassword('');
                setConfirmPassword('');
              }}
              disabled={isLoading}
              className={`text-sm transition-colors duration-500 ${
                isDark
                  ? 'text-neutral-400 hover:text-white'
                  : 'text-neutral-600 hover:text-neutral-900'
              } disabled:opacity-50`}
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Login'}
            </button>
          </div>
        </div>
      </div>

      {/* Email Verification Modal */}
      {showVerification && (
        <EmailVerificationModal
          email={email}
          onVerified={handleEmailVerified}
          onCancel={() => {
            setShowVerification(false);
            log('info', 'Email verification cancelled by user');
          }}
          onResend={handleResendCode}
        />
      )}
    </div>
  );
}