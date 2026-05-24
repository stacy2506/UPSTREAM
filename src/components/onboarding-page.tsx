import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ArrowRight, Flag } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { availableInterests, countries } from '../types/user';
import { storage } from '../utils/storage';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const user = storage.getUser();
  
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [countryCode, setCountryCode] = useState(user?.countryCode || '');

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleNext = () => {
    if (step === 1 && username.trim()) {
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleComplete = () => {
    if (user) {
      const updatedUser = {
        ...user,
        username: username.trim(),
        bio: bio.trim(),
        interests: selectedInterests,
        countryCode: countryCode,
      };
      storage.setUser(updatedUser);
      localStorage.removeItem('needsOnboarding');
      navigate('/rooms');
    }
  };

  const canProceed = () => {
    if (step === 1) return username.trim().length > 0;
    if (step === 3) return selectedInterests.length >= 3;
    return true;
  };

  return (
    <div className={`min-h-screen flex items-center justify-center px-6 transition-colors ${
      isDark 
        ? 'bg-gradient-to-br from-gray-900 to-gray-800' 
        : 'bg-gradient-to-br from-blue-50 to-indigo-100'
    }`}>
      <div className="w-full max-w-2xl">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 flex-1 mx-1 rounded-full transition-colors ${
                  s <= step ? isDark ? 'bg-white' : 'bg-neutral-900' : isDark ? 'bg-gray-700' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
          <p className={`text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Step {step} of 3
          </p>
        </div>

        {/* Content */}
        <div className={`rounded-2xl shadow-xl p-8 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
          {step === 1 && (
            <div>
              <h2 className={`mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Choose Your Username
              </h2>
              <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                This is how others will see you in the forum.
              </p>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  isDark 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className={`mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Tell Us About Yourself
              </h2>
              <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Write a short bio (optional).
              </p>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="I'm a student passionate about..."
                rows={5}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none ${
                  isDark 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className={`mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Select Your Interests
              </h2>
              <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Choose at least 3 topics you're interested in.
              </p>
              <div className="flex flex-wrap gap-2 max-h-96 overflow-y-auto p-2">
                {availableInterests.map((interest) => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`px-4 py-2 rounded-full text-sm transition-colors ${
                      selectedInterests.includes(interest)
                        ? isDark ? 'bg-white text-black' : 'bg-neutral-900 text-white'
                        : isDark 
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {interest}
                    {selectedInterests.includes(interest) && (
                      <X className="inline w-3 h-3 ml-1" />
                    )}
                  </button>
                ))}
              </div>
              <p className={`mt-4 text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                Selected: {selectedInterests.length}/3
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-4 mt-8">
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className={`px-6 py-3 rounded-lg transition-colors ${
                  isDark 
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Back
              </button>
            )}
            <button
              onClick={step === 3 ? handleComplete : handleNext}
              disabled={!canProceed()}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg transition-colors ${
                canProceed()
                  ? isDark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-neutral-900 text-white hover:bg-neutral-800'
                  : isDark 
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {step === 3 ? 'Complete' : 'Next'}
              {step < 3 && <ArrowRight className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}