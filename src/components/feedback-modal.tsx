/**
 * Feedback Modal
 * Professional feedback collection system for user input and support requests
 */

import { Send, X, Lightbulb, HelpCircle, Heart } from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { toast } from 'sonner@2.0.3';
import { feedbackAPI } from '../services/api-rest';

interface FeedbackModalProps {
  onClose: () => void;
  isAutoPrompt?: boolean;
}

type FeedbackType = 'feedback' | 'support' | 'appreciation';

export default function FeedbackModal({ onClose, isAutoPrompt = false }: FeedbackModalProps) {
  const { isDark } = useTheme();
  const [feedbackType, setFeedbackType] = useState<FeedbackType>('feedback');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const feedbackOptions: { type: FeedbackType; label: string; icon: typeof Lightbulb; description: string }[] = [
    { type: 'feedback', label: 'Feedback', icon: Lightbulb, description: 'Suggestions & ideas' },
    { type: 'support', label: 'Support', icon: HelpCircle, description: 'Get help' },
    { type: 'appreciation', label: 'Appreciation', icon: Heart, description: 'Share the love' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) {
      toast.error('Please enter your message');
      return;
    }

    if (message.trim().length < 10) {
      toast.error('Please provide a more detailed message (at least 10 characters)');
      return;
    }

    setIsSubmitting(true);

    try {
      await feedbackAPI.submitFeedback({
        type: feedbackType,
        message: message.trim(),
        email: email.trim() || undefined,
      });

      toast.success('Thank you! Your feedback has been submitted successfully.');
      setMessage('');
      setEmail('');
      onClose();
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      toast.error('Unable to submit feedback. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedOption = feedbackOptions.find(opt => opt.type === feedbackType);

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className={`w-full max-w-lg rounded-2xl shadow-2xl border transition-colors duration-500 ${
          isDark ? 'bg-neutral-950 border-neutral-800' : 'bg-white border-neutral-200'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-5 border-b ${
          isDark ? 'border-neutral-800' : 'border-neutral-200'
        }`}>
          <div>
            <h2 className={`text-lg transition-colors duration-500 ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}>
              {isAutoPrompt ? 'We Value Your Feedback' : 'Feedback & Support'}
            </h2>
            <p className={`text-xs mt-1 transition-colors duration-500 ${
              isDark ? 'text-neutral-500' : 'text-neutral-600'
            }`}>
              Help us improve your experience
            </p>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-all duration-200 ${
              isDark 
                ? 'hover:bg-neutral-900 text-neutral-400 hover:text-white' 
                : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
            }`}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Type selector */}
          <div>
            <label className={`block text-sm mb-3 transition-colors duration-500 ${
              isDark ? 'text-neutral-300' : 'text-neutral-700'
            }`}>
              What would you like to share?
            </label>
            <div className="grid grid-cols-3 gap-3">
              {feedbackOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = feedbackType === option.type;
                return (
                  <button
                    key={option.type}
                    type="button"
                    onClick={() => setFeedbackType(option.type)}
                    className={`p-3 rounded-xl text-center transition-all duration-200 border ${
                      isSelected
                        ? isDark
                          ? 'bg-white text-black border-white shadow-lg'
                          : 'bg-neutral-900 text-white border-neutral-900 shadow-lg'
                        : isDark
                          ? 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:bg-neutral-800 hover:text-neutral-300'
                          : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100 hover:text-neutral-900'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mx-auto mb-1.5 ${
                      isSelected 
                        ? '' 
                        : isDark ? 'opacity-60' : 'opacity-70'
                    }`} />
                    <div className="text-xs">{option.label}</div>
                    <div className={`text-[10px] mt-0.5 ${
                      isSelected
                        ? isDark ? 'text-neutral-600' : 'text-neutral-400'
                        : isDark ? 'text-neutral-600' : 'text-neutral-500'
                    }`}>
                      {option.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Message textarea */}
          <div>
            <label className={`block text-sm mb-2 transition-colors duration-500 ${
              isDark ? 'text-neutral-300' : 'text-neutral-700'
            }`}>
              Your message <span className="text-red-500">*</span>
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                feedbackType === 'feedback' 
                  ? 'Share your thoughts, suggestions, or ideas for improvement...'
                  : feedbackType === 'support'
                    ? 'Describe the issue you\'re experiencing or question you have...'
                    : 'Tell us what you appreciate about the platform...'
              }
              rows={5}
              className={`w-full px-4 py-3 rounded-xl border text-sm resize-none transition-all duration-200 ${
                isDark
                  ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-600 focus:border-neutral-700'
                  : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-500 focus:border-neutral-300'
              } focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                isDark ? 'focus:ring-neutral-700' : 'focus:ring-neutral-300'
              }`}
              required
            />
            <div className={`text-xs mt-1.5 transition-colors duration-500 ${
              isDark ? 'text-neutral-600' : 'text-neutral-500'
            }`}>
              {message.length} / 1000 characters
            </div>
          </div>

          {/* Optional email */}
          <div>
            <label className={`block text-sm mb-2 transition-colors duration-500 ${
              isDark ? 'text-neutral-300' : 'text-neutral-700'
            }`}>
              Email address <span className={`text-xs transition-colors duration-500 ${
                isDark ? 'text-neutral-600' : 'text-neutral-500'
              }`}>(optional)</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              className={`w-full px-4 py-3 rounded-xl border text-sm transition-all duration-200 ${
                isDark
                  ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-600 focus:border-neutral-700'
                  : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-500 focus:border-neutral-300'
              } focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                isDark ? 'focus:ring-neutral-700' : 'focus:ring-neutral-300'
              }`}
            />
            <p className={`text-xs mt-1.5 transition-colors duration-500 ${
              isDark ? 'text-neutral-600' : 'text-neutral-500'
            }`}>
              We'll use this to follow up if needed
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 px-5 py-3 rounded-xl text-sm transition-all duration-200 ${
                isDark
                  ? 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-300 border border-neutral-800'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900 border border-neutral-200'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!message.trim() || isSubmitting || message.length > 1000}
              className={`flex-1 px-5 py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition-all duration-200 ${
                message.trim() && !isSubmitting && message.length <= 1000
                  ? isDark
                    ? 'bg-white text-black hover:bg-neutral-100 shadow-lg'
                    : 'bg-neutral-900 text-white hover:bg-neutral-800 shadow-lg'
                  : isDark
                    ? 'bg-neutral-900 text-neutral-700 cursor-not-allowed border border-neutral-800'
                    : 'bg-neutral-200 text-neutral-400 cursor-not-allowed border border-neutral-300'
              }`}
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.928l3-2.647z"></path>
                  </svg>
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Feedback</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
