import { Meme } from '../types/meme';

/**
 * Dummy Memes Dataset
 * 
 * TO REMOVE FOR PRODUCTION:
 * 1. Delete this file: /data/dummy-memes.ts
 * 2. In room-memes-view.tsx, remove the import
 * 3. Replace with real API calls with pagination
 */

// Helper to generate meme batches for infinite scroll
const generateMemeBatch = (startId: number, count: number): Omit<Meme, 'id'>[] => {
  const memeTemplates = [
    {
      imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500',
      hashtags: ['coding', 'developer', 'programming'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=500',
      hashtags: ['debug', 'rubberduct', 'coding'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=500',
      hashtags: ['bugfix', 'victory', 'programming'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=500',
      hashtags: ['stackoverflow', 'help', 'coding'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1484417894907-623942c8ee29?w=500',
      hashtags: ['debugging', 'nightcode', 'tired'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500',
      hashtags: ['clientlife', 'requirements', 'changes'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=500',
      hashtags: ['production', 'development', 'devops'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=500',
      hashtags: ['frontend', 'backend', 'webdev'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=500',
      hashtags: ['codereview', 'teamwork', 'git'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=500',
      hashtags: ['junior', 'senior', 'experience'],
    },
  ];

  return Array.from({ length: count }, (_, i) => {
    const index = (startId + i) % memeTemplates.length;
    const template = memeTemplates[index];
    return {
      roomId: ['compsci', 'engineering', 'mathematics', 'physics', 'chemistry', 'biology'][
        (startId + i) % 6
      ],
      username: ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank'][(startId + i) % 6],
      imageUrl: template.imageUrl,
      caption: '',
      hashtags: template.hashtags,
      upvotes: Math.floor(Math.random() * 100),
      timestamp: `${Math.floor(Math.random() * 12) + 1}h ago`,
    };
  });
};

// Initial batch of memes (first page)
export const DUMMY_MEMES_PAGE_1: Omit<Meme, 'id'>[] = generateMemeBatch(0, 20);

// Second batch (for infinite scroll)
export const DUMMY_MEMES_PAGE_2: Omit<Meme, 'id'>[] = generateMemeBatch(20, 20);

// Third batch
export const DUMMY_MEMES_PAGE_3: Omit<Meme, 'id'>[] = generateMemeBatch(40, 20);

// Export all batches
export const ALL_DUMMY_MEMES = [
  ...DUMMY_MEMES_PAGE_1,
  ...DUMMY_MEMES_PAGE_2,
  ...DUMMY_MEMES_PAGE_3,
];

// Helper function to simulate API call for pagination
export const fetchMemePage = (page: number, pageSize: number = 20): Omit<Meme, 'id'>[] => {
  const startIndex = page * pageSize;
  return generateMemeBatch(startIndex, pageSize);
};

export default DUMMY_MEMES_PAGE_1;