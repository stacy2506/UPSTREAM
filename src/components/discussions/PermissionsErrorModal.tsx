/**
 * Permissions Error Modal
 * Shows when user doesn't meet requirements to create discussions
 */

import { AlertTriangle, X } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

interface PermissionsErrorModalProps {
  requirements: {
    accountAgeDays: number;
    currentAgeDays: number;
    activityScore: number;
    currentScore: number;
  };
  onClose: () => void;
}

export default function PermissionsErrorModal({ requirements, onClose }: PermissionsErrorModalProps) {
  const { isDark } = useTheme();

  const daysLeft = Math.max(0, requirements.accountAgeDays - requirements.currentAgeDays);
  const scoreNeeded = Math.max(0, requirements.activityScore - requirements.currentScore);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div 
        className={`w-full max-w-md rounded-2xl p-6 relative ${
          isDark ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-neutral-200 shadow-xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-1 rounded-lg transition-colors ${
            isDark ? 'hover:bg-neutral-800' : 'hover:bg-neutral-100'
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className={`p-2 rounded-full ${
            isDark ? 'bg-orange-900/30 text-orange-400' : 'bg-orange-100 text-orange-600'
          }`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-medium">Discussion Requirements Not Met</h3>
            <p className={`text-xs ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              You need to meet these requirements to create discussions
            </p>
          </div>
        </div>

        {/* Requirements */}
        <div className="space-y-3">
          {/* Account Age */}
          <div className={`p-3 rounded-lg ${isDark ? 'bg-neutral-800' : 'bg-neutral-50'}`}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm">Account Age</span>
              <span className={`text-xs ${
                requirements.currentAgeDays >= requirements.accountAgeDays
                  ? isDark ? 'text-green-400' : 'text-green-600'
                  : isDark ? 'text-orange-400' : 'text-orange-600'
              }`}>
                {requirements.currentAgeDays >= requirements.accountAgeDays ? '✓ Complete' : '⏳ In Progress'}
              </span>
            </div>
            <div className={`text-xs ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              Required: {requirements.accountAgeDays} days • Current: {requirements.currentAgeDays} days
            </div>
            {daysLeft > 0 && (
              <div className={`text-xs mt-1 ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>
                {daysLeft} day{daysLeft !== 1 ? 's' : ''} remaining
              </div>
            )}
            {/* Progress bar */}
            <div className={`mt-2 h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-neutral-700' : 'bg-neutral-200'}`}>
              <div 
                className={`h-full transition-all ${
                  requirements.currentAgeDays >= requirements.accountAgeDays
                    ? 'bg-green-500'
                    : 'bg-orange-500'
                }`}
                style={{ width: `${Math.min(100, (requirements.currentAgeDays / requirements.accountAgeDays) * 100)}%` }}
              />
            </div>
          </div>

          {/* Activity Score */}
          <div className={`p-3 rounded-lg ${isDark ? 'bg-neutral-800' : 'bg-neutral-50'}`}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm">Activity Score</span>
              <span className={`text-xs ${
                requirements.currentScore >= requirements.activityScore
                  ? isDark ? 'text-green-400' : 'text-green-600'
                  : isDark ? 'text-orange-400' : 'text-orange-600'
              }`}>
                {requirements.currentScore >= requirements.activityScore ? '✓ Complete' : '⏳ In Progress'}
              </span>
            </div>
            <div className={`text-xs ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              Required: {requirements.activityScore} points • Current: {requirements.currentScore} points
            </div>
            {scoreNeeded > 0 && (
              <div className={`text-xs mt-1 ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>
                {scoreNeeded} point{scoreNeeded !== 1 ? 's' : ''} needed
              </div>
            )}
            {/* Progress bar */}
            <div className={`mt-2 h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-neutral-700' : 'bg-neutral-200'}`}>
              <div 
                className={`h-full transition-all ${
                  requirements.currentScore >= requirements.activityScore
                    ? 'bg-green-500'
                    : 'bg-orange-500'
                }`}
                style={{ width: `${Math.min(100, (requirements.currentScore / requirements.activityScore) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Info */}
        <div className={`mt-4 p-3 rounded-lg text-xs ${isDark ? 'bg-neutral-800 text-neutral-400' : 'bg-neutral-100 text-neutral-600'}`}>
          <p className="mb-2"><strong>💡 How to increase your activity score:</strong></p>
          <ul className="space-y-1 ml-4 list-disc">
            <li>Ask questions in the Q&A boards</li>
            <li>Reply to discussions and help others</li>
            <li>Receive upvotes on your posts and answers</li>
            <li>Participate in global chat discussions</li>
          </ul>
        </div>

        {/* Action */}
        <button
          onClick={onClose}
          className={`w-full mt-4 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            isDark
              ? 'bg-white text-black hover:bg-neutral-200'
              : 'bg-neutral-900 text-white hover:bg-neutral-800'
          }`}
        >
          Got it
        </button>
      </div>
    </div>
  );
}
