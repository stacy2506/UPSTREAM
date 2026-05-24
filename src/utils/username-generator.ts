const adjectives = [
  'Swift', 'Bright', 'Cosmic', 'Clever', 'Quantum', 'Neural', 'Digital', 'Binary',
  'Stellar', 'Atomic', 'Noble', 'Dynamic', 'Crystal', 'Neon', 'Cyber', 'Pixel',
  'Silent', 'Rapid', 'Ultra', 'Prime', 'Epic', 'Blazing', 'Arctic', 'Solar'
];

const nouns = [
  'Phoenix', 'Falcon', 'Tiger', 'Dragon', 'Wolf', 'Eagle', 'Shark', 'Lion',
  'Panda', 'Raven', 'Fox', 'Bear', 'Hawk', 'Viper', 'Lynx', 'Gecko',
  'Owl', 'Cobra', 'Jaguar', 'Cheetah', 'Otter', 'Penguin', 'Dolphin', 'Rhino'
];

export function generateRandomUsername(): string {
  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const number = Math.floor(Math.random() * 1000);
  return `${adjective}${noun}${number}`;
}
