import { GlobalRoom } from '../types/global-room';

// Dummy global rooms data (sandbox rooms that expire)
// Rooms are tied to specific subject rooms and auto-created when full
export const DUMMY_GLOBAL_ROOMS: GlobalRoom[] = [
  // Computer Science Rooms
  {
    id: 'cs-global-1',
    name: 'CS Lounge #1',
    description: 'General CS discussion and questions',
    participantCount: 42,
    maxParticipants: 50,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    isActive: true,
    tags: ['compsci', 'programming'],
    createdBy: 'admin',
    roomId: 'compsci',
  },
  {
    id: 'cs-global-2',
    name: 'CS Code Review',
    description: 'Share and review code snippets',
    participantCount: 48,
    maxParticipants: 50,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    isActive: true,
    tags: ['compsci', 'code-review'],
    createdBy: 'devMaster',
    roomId: 'compsci',
    isSpectatorOnly: false,
  },
  
  // Mathematics Rooms
  {
    id: 'math-global-1',
    name: 'Math Lounge #1',
    description: 'Relaxed math discussions and problem-solving',
    participantCount: 28,
    maxParticipants: 50,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    isActive: true,
    tags: ['mathematics', 'casual'],
    createdBy: 'mathGeek42',
    roomId: 'mathematics',
  },
  
  // Physics Rooms
  {
    id: 'physics-global-1',
    name: 'Physics Cafe',
    description: 'Discuss physics concepts and theories',
    participantCount: 15,
    maxParticipants: 40,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    isActive: true,
    tags: ['physics', 'theory'],
    createdBy: 'physicsProf',
    roomId: 'physics',
  },
  
  // Chemistry Rooms
  {
    id: 'chem-global-1',
    name: 'Chemistry Lab',
    description: 'Chemistry experiments and reactions',
    participantCount: 31,
    maxParticipants: 60,
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    isActive: true,
    tags: ['chemistry', 'experiments'],
    createdBy: 'chemWizard',
    roomId: 'chemistry',
  },
  
  // Biology Rooms
  {
    id: 'bio-global-1',
    name: 'Bio Study Group',
    description: 'Biology concepts and study sessions',
    participantCount: 45,
    maxParticipants: 50,
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    isActive: true,
    tags: ['biology', 'study'],
    createdBy: 'bioStudent',
    roomId: 'biology',
  },
  
  // Engineering Rooms
  {
    id: 'eng-global-1',
    name: 'Engineering Hub',
    description: 'All engineering disciplines welcome',
    participantCount: 35,
    maxParticipants: 80,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 0.5 * 24 * 60 * 60 * 1000).toISOString(),
    isActive: true,
    tags: ['engineering', 'projects'],
    createdBy: 'engineer101',
    roomId: 'engineering',
  },
];

// Function to create a new room when existing ones are full
export const createNewGlobalRoom = (roomId: string, roomCounter: number): GlobalRoom => {
  const roomNames: Record<string, string> = {
    compsci: 'CS Lounge',
    mathematics: 'Math Lounge',
    physics: 'Physics Cafe',
    chemistry: 'Chemistry Lab',
    biology: 'Bio Study Group',
    engineering: 'Engineering Hub',
  };

  return {
    id: `${roomId}-global-${Date.now()}`,
    name: `${roomNames[roomId] || 'Room'} #${roomCounter}`,
    description: 'Auto-created room for overflow',
    participantCount: 0,
    maxParticipants: 50,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    isActive: true,
    tags: [roomId, 'auto-created'],
    createdBy: 'system',
    roomId,
  };
};