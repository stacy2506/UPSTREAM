import { useState, useEffect } from 'react';

const FEEDBACK_KEY = 'last_feedback_prompt';
const MIN_HOURS = 8;
const MAX_HOURS = 16;

export function useFeedbackPrompt() {
  const [showFeedbackPrompt, setShowFeedbackPrompt] = useState(false);

  useEffect(() => {
    // Check if we should show feedback prompt
    const lastPrompt = localStorage.getItem(FEEDBACK_KEY);
    const now = Date.now();

    if (lastPrompt) {
      const lastPromptTime = parseInt(lastPrompt, 10);
      const hoursSinceLastPrompt = (now - lastPromptTime) / (1000 * 60 * 60);
      
      // Random interval between MIN_HOURS and MAX_HOURS
      const randomHours = MIN_HOURS + Math.random() * (MAX_HOURS - MIN_HOURS);

      if (hoursSinceLastPrompt >= randomHours) {
        // Show prompt after a small delay (5-10 seconds after page load)
        const delay = 5000 + Math.random() * 5000;
        const timeout = setTimeout(() => {
          setShowFeedbackPrompt(true);
          localStorage.setItem(FEEDBACK_KEY, now.toString());
        }, delay);

        return () => clearTimeout(timeout);
      }
    } else {
      // First time - set the timestamp but don't show prompt immediately
      localStorage.setItem(FEEDBACK_KEY, now.toString());
    }
  }, []);

  const closeFeedbackPrompt = () => {
    setShowFeedbackPrompt(false);
  };

  return { showFeedbackPrompt, closeFeedbackPrompt };
}
