import { Check, X } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

interface PasswordStrengthChecklistProps {
  password: string;
}

interface CheckItem {
  label: string;
  met: boolean;
}

export default function PasswordStrengthChecklist({ password }: PasswordStrengthChecklistProps) {
  const { isDark } = useTheme();

  const checks: CheckItem[] = [
    {
      label: 'At least 8 characters',
      met: password.length >= 8,
    },
    {
      label: 'Contains uppercase letter',
      met: /[A-Z]/.test(password),
    },
    {
      label: 'Contains lowercase letter',
      met: /[a-z]/.test(password),
    },
    {
      label: 'Contains number',
      met: /[0-9]/.test(password),
    },
    {
      label: 'Contains special character (!@#$%^&*)',
      met: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    },
  ];

  const metCount = checks.filter(c => c.met).length;
  const strength = metCount === 0 ? 'none' : metCount <= 2 ? 'weak' : metCount <= 3 ? 'medium' : metCount <= 4 ? 'good' : 'strong';
  
  const strengthColor = {
    none: 'bg-slate-400',
    weak: 'bg-red-500',
    medium: 'bg-orange-500',
    good: 'bg-yellow-500',
    strong: 'bg-green-500',
  }[strength];

  const strengthText = {
    none: 'No password',
    weak: 'Weak',
    medium: 'Medium',
    good: 'Good',
    strong: 'Strong',
  }[strength];

  if (!password) return null;

  return (
    <div className={`mt-3 p-3 rounded-lg border ${
      isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'
    }`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium">
          Password strength:
        </span>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded ${strengthColor} text-white`}>
          {strengthText}
        </span>
      </div>
      
      <div className="flex gap-1 mb-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i <= metCount ? strengthColor : isDark ? 'bg-slate-700' : 'bg-slate-300'
            }`}
          />
        ))}
      </div>

      <div className="space-y-1.5">
        {checks.map((check, idx) => (
          <div key={idx} className="flex items-center gap-2">
            {check.met ? (
              <Check className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
            ) : (
              <X className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            )}
            <span className={`text-xs ${
              check.met 
                ? isDark ? 'text-green-400' : 'text-green-600'
                : isDark ? 'text-slate-400' : 'text-slate-600'
            }`}>
              {check.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
