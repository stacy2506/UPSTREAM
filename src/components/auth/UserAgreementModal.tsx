import { useState } from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import APP_CONFIG from '../../config/app.config';

interface UserAgreementModalProps {
  onAccept: () => void;
}

export default function UserAgreementModal({ onAccept }: UserAgreementModalProps) {
  const { isDark } = useTheme();
  const [hasScrolled, setHasScrolled] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const element = e.currentTarget;
    const isNearBottom = element.scrollHeight - element.scrollTop - element.clientHeight < 50;
    if (isNearBottom && !hasScrolled) {
      setHasScrolled(true);
    }
  };

  const canAccept = hasScrolled && agreedToTerms && agreedToPrivacy;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div 
        className={`w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden ${
          isDark ? 'bg-neutral-900' : 'bg-white'
        }`}
        style={{ maxHeight: '90vh' }}
      >
        {/* Header */}
        <div className={`px-6 py-5 border-b ${
          isDark ? 'border-neutral-800' : 'border-neutral-200'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              isDark ? 'bg-neutral-800' : 'bg-neutral-100'
            }`}>
              <FileText className={`w-5 h-5 ${
                isDark ? 'text-white' : 'text-neutral-900'
              }`} />
            </div>
            <div>
              <h2 className={`font-semibold ${
                isDark ? 'text-white' : 'text-neutral-900'
              }`}>
                Terms of Service & Privacy Policy
              </h2>
              <p className={`text-xs mt-0.5 ${
                isDark ? 'text-neutral-500' : 'text-neutral-600'
              }`}>
                Please read and accept to continue
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div 
          className={`px-6 py-6 overflow-y-auto ${
            isDark ? 'text-neutral-300' : 'text-neutral-700'
          }`}
          style={{ maxHeight: 'calc(90vh - 240px)' }}
          onScroll={handleScroll}
        >
          {/* Terms of Service */}
          <section className="mb-8">
            <h3 className={`text-lg font-semibold mb-3 ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}>
              Terms of Service
            </h3>
            
            <div className="space-y-4 text-sm">
              <p>
                Welcome to {APP_CONFIG.APP_METADATA.NAME}. By accessing or using our platform, you agree to be bound by these Terms of Service.
              </p>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  1. Account Usage
                </h4>
                <ul className="space-y-1 ml-4">
                  <li>• You must be at least 13 years old to use this service</li>
                  <li>• You are responsible for maintaining account security</li>
                  <li>• One account per person; no account sharing</li>
                  <li>• You must provide accurate information during registration</li>
                </ul>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  2. Content Guidelines
                </h4>
                <ul className="space-y-1 ml-4">
                  <li>• Be respectful and professional in all interactions</li>
                  <li>• No harassment, hate speech, or discriminatory content</li>
                  <li>• No spam, advertising, or self-promotion</li>
                  <li>• No copyrighted material without permission</li>
                  <li>• No personal information of others</li>
                  <li>• Keep content relevant to STEM topics</li>
                </ul>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  3. Intellectual Property
                </h4>
                <ul className="space-y-1 ml-4">
                  <li>• You retain rights to your original content</li>
                  <li>• By posting, you grant us a license to display and distribute your content</li>
                  <li>• Respect others' intellectual property rights</li>
                </ul>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  4. Prohibited Activities
                </h4>
                <ul className="space-y-1 ml-4">
                  <li>• No hacking, reverse engineering, or exploiting vulnerabilities</li>
                  <li>• No automated bots or scrapers without permission</li>
                  <li>• No selling or transferring accounts</li>
                  <li>• No impersonation of others</li>
                </ul>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  5. Termination
                </h4>
                <p>
                  We reserve the right to suspend or terminate accounts that violate these terms. 
                  You may delete your account at any time from your profile settings.
                </p>
              </div>
            </div>
          </section>

          {/* Privacy Policy */}
          <section className="mb-8">
            <h3 className={`text-lg font-semibold mb-3 ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}>
              Privacy Policy
            </h3>
            
            <div className="space-y-4 text-sm">
              <p>
                Your privacy is important to us. This policy explains how we collect, use, and protect your data.
              </p>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  1. Information We Collect
                </h4>
                <ul className="space-y-1 ml-4">
                  <li>• Email address (for authentication)</li>
                  <li>• Username (randomly generated or chosen)</li>
                  <li>• Content you post (questions, answers, messages, memes)</li>
                  <li>• Usage data (pages visited, features used)</li>
                  <li>• Device information (browser type, IP address)</li>
                </ul>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  2. How We Use Your Information
                </h4>
                <ul className="space-y-1 ml-4">
                  <li>• Provide and improve our services</li>
                  <li>• Authenticate and secure your account</li>
                  <li>• Send important notifications (email verification, etc.)</li>
                  <li>• Analyze usage patterns to improve user experience</li>
                  <li>• Prevent fraud and abuse</li>
                </ul>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  3. Data Security
                </h4>
                <ul className="space-y-1 ml-4">
                  <li>• All data transmitted over HTTPS</li>
                  <li>• Passwords are hashed and never stored in plain text</li>
                  <li>• Regular security audits and updates</li>
                  <li>• Limited employee access to user data</li>
                </ul>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  4. Data Sharing
                </h4>
                <ul className="space-y-1 ml-4">
                  <li>• We never sell your personal data</li>
                  <li>• Public content (questions, answers, memes) is visible to all users</li>
                  <li>• We may share anonymized data for research purposes</li>
                  <li>• Legal compliance may require disclosure</li>
                </ul>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  5. Your Rights (GDPR)
                </h4>
                <ul className="space-y-1 ml-4">
                  <li>• Access your personal data</li>
                  <li>• Correct inaccurate data</li>
                  <li>• Delete your account and data</li>
                  <li>• Export your data</li>
                  <li>• Withdraw consent</li>
                </ul>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  6. Cookies
                </h4>
                <p>
                  We use essential cookies for authentication and preferences. 
                  Optional cookies help us improve the platform. You can manage cookie preferences anytime.
                </p>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section className={`p-4 rounded-lg text-sm ${
            isDark ? 'bg-neutral-800' : 'bg-neutral-100'
          }`}>
            <p className="mb-2">
              <strong>Questions or concerns?</strong>
            </p>
            <p>
              Contact us at:{' '}
              <a 
                href={`mailto:${APP_CONFIG.APP_METADATA.URLS.LEGAL}`}
                className={`underline ${
                  isDark ? 'text-white hover:text-neutral-300' : 'text-neutral-900 hover:text-neutral-700'
                }`}
              >
                {APP_CONFIG.APP_METADATA.URLS.LEGAL}
              </a>
            </p>
            <p className={`text-xs mt-2 ${
              isDark ? 'text-neutral-500' : 'text-neutral-600'
            }`}>
              Last updated: {APP_CONFIG.APP_METADATA.LEGAL.LAST_UPDATED}
            </p>
          </section>
        </div>

        {/* Scroll Indicator */}
        {!hasScrolled && (
          <div className={`px-6 py-2 text-center text-xs border-t ${
            isDark 
              ? 'bg-orange-950/30 text-orange-400 border-orange-900' 
              : 'bg-orange-50 text-orange-600 border-orange-200'
          }`}>
            ↓ Please scroll to the bottom to continue
          </div>
        )}

        {/* Footer */}
        <div className={`px-6 py-4 border-t ${
          isDark ? 'border-neutral-800 bg-neutral-900' : 'border-neutral-200 bg-white'
        }`}>
          {/* Checkboxes */}
          <div className="space-y-3 mb-4">
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                disabled={!hasScrolled}
                className={`mt-0.5 w-4 h-4 rounded border-2 transition-colors ${
                  isDark
                    ? 'bg-neutral-800 border-neutral-700 checked:bg-white checked:border-white'
                    : 'bg-white border-neutral-300 checked:bg-neutral-900 checked:border-neutral-900'
                } disabled:opacity-30 disabled:cursor-not-allowed`}
              />
              <span className={`text-sm ${
                hasScrolled
                  ? isDark ? 'text-neutral-300 group-hover:text-white' : 'text-neutral-700 group-hover:text-neutral-900'
                  : 'text-neutral-500'
              }`}>
                I have read and agree to the Terms of Service
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={agreedToPrivacy}
                onChange={(e) => setAgreedToPrivacy(e.target.checked)}
                disabled={!hasScrolled}
                className={`mt-0.5 w-4 h-4 rounded border-2 transition-colors ${
                  isDark
                    ? 'bg-neutral-800 border-neutral-700 checked:bg-white checked:border-white'
                    : 'bg-white border-neutral-300 checked:bg-neutral-900 checked:border-neutral-900'
                } disabled:opacity-30 disabled:cursor-not-allowed`}
              />
              <span className={`text-sm ${
                hasScrolled
                  ? isDark ? 'text-neutral-300 group-hover:text-white' : 'text-neutral-700 group-hover:text-neutral-900'
                  : 'text-neutral-500'
              }`}>
                I acknowledge the Privacy Policy and understand how my data is used
              </span>
            </label>
          </div>

          {/* Accept Button */}
          <button
            onClick={onAccept}
            disabled={!canAccept}
            className={`w-full py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
              canAccept
                ? isDark
                  ? 'bg-white text-black hover:bg-neutral-200'
                  : 'bg-neutral-900 text-white hover:bg-neutral-800'
                : isDark
                  ? 'bg-neutral-800 text-neutral-600 cursor-not-allowed'
                  : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Accept & Continue</span>
          </button>

          {!hasScrolled && (
            <p className={`text-xs text-center mt-2 ${
              isDark ? 'text-neutral-500' : 'text-neutral-600'
            }`}>
              Scroll to the bottom to enable this button
            </p>
          )}
        </div>
      </div>
    </div>
  );
}