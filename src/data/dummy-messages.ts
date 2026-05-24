import { Message } from '../types/message';

/**
 * Dummy Messages Dataset
 * 
 * TO REMOVE FOR PRODUCTION:
 * 1. Delete this file: /data/dummy-messages.ts
 * 2. In room-view-new.tsx, remove the import and initial state
 * 3. Replace with real-time WebSocket/API messages
 */

export const DUMMY_MESSAGES: Omit<Message, 'id' | 'roomId'>[] = [
  // Welcome & Introduction
  {
    username: 'SystemBot',
    text: '👋 Welcome to the Computer Science chatroom! Feel free to ask questions, share resources, or just chat with fellow students.',
    timestamp: '09:00',
  },

  // Regular text messages
  {
    username: 'Alice',
    text: 'Hey everyone! Anyone working on algorithms today?',
    timestamp: '09:15',
  },
  {
    username: 'Bob',
    text: 'Yeah! I\'m trying to understand dynamic programming better',
    timestamp: '09:16',
  },

  // Message with markdown-style text
  {
    username: 'Alice',
    text: 'DP is tricky at first but once it clicks, it\'s super powerful! Start with the Fibonacci sequence - it\'s the classic intro',
    timestamp: '09:17',
  },

  // Reply example
  {
    username: 'Charlie',
    text: 'Thanks for the tip! I\'ll check that out',
    timestamp: '09:18',
    replyTo: {
      id: 3,
      username: 'Alice',
      text: 'DP is tricky at first but once it clicks, it\'s super powerful! Start with the Fibonacci sequence - it\'s the classic intro',
    },
  },

  // Code snippet discussion
  {
    username: 'Diana',
    text: 'Quick question: what\'s the time complexity of binary search again?',
    timestamp: '09:25',
  },
  {
    username: 'Bob',
    text: 'O(log n) - you cut the search space in half each iteration',
    timestamp: '09:26',
  },

  // GIF message example (showcasing GIF support)
  {
    username: 'Eve',
    text: 'https://media.giphy.com/media/111ebonMs90YLu/giphy.gif',
    timestamp: '09:30',
    gifUrl: 'https://media.giphy.com/media/111ebonMs90YLu/giphy.gif',
  },

  // Reply to GIF
  {
    username: 'Frank',
    text: '😂 That\'s exactly how I feel debugging!',
    timestamp: '09:31',
    replyTo: {
      id: 7,
      username: 'Eve',
      text: 'https://media.giphy.com/media/111ebonMs90YLu/giphy.gif',
      gifUrl: 'https://media.giphy.com/media/111ebonMs90YLu/giphy.gif',
    },
  },

  // Mention example
  {
    username: 'Alice',
    text: '@Bob did you finish that recursion assignment?',
    timestamp: '09:45',
  },
  {
    username: 'Bob',
    text: 'Almost! Just debugging the last test case',
    timestamp: '09:46',
  },

  // Longer message
  {
    username: 'Charlie',
    text: 'Has anyone here used GraphQL? I\'m trying to decide between REST and GraphQL for my new project. Looking for pros/cons from real experience',
    timestamp: '10:00',
  },
  {
    username: 'Diana',
    text: 'I\'ve used both! GraphQL is great when you have complex nested data and want to avoid over-fetching. REST is simpler for CRUD operations',
    timestamp: '10:02',
  },

  // Another GIF
  {
    username: 'Eve',
    text: 'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
    timestamp: '10:15',
    gifUrl: 'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
  },

  // Short messages (showcasing grouping)
  {
    username: 'Frank',
    text: 'Anyone up for a coding session?',
    timestamp: '10:20',
  },
  {
    username: 'Frank',
    text: 'Working on LeetCode problems',
    timestamp: '10:20',
  },
  {
    username: 'Frank',
    text: 'Could use some company 😄',
    timestamp: '10:21',
  },

  // Reply chain
  {
    username: 'Alice',
    text: 'I\'m in! What problem are you on?',
    timestamp: '10:22',
    replyTo: {
      id: 15,
      username: 'Frank',
      text: 'Anyone up for a coding session?',
    },
  },
  {
    username: 'Frank',
    text: 'Two Sum - trying to optimize it beyond brute force',
    timestamp: '10:23',
  },

  // Resource sharing
  {
    username: 'Bob',
    text: 'Pro tip: use a hash map! Brings it down to O(n) time complexity',
    timestamp: '10:24',
    replyTo: {
      id: 17,
      username: 'Frank',
      text: 'Two Sum - trying to optimize it beyond brute force',
    },
  },

  // Celebration
  {
    username: 'Frank',
    text: 'IT WORKS!! Thanks @Bob! 🎉',
    timestamp: '10:30',
  },

  // Another GIF (celebration)
  {
    username: 'Charlie',
    text: 'https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif',
    timestamp: '10:31',
    gifUrl: 'https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif',
  },

  // Study group formation
  {
    username: 'Diana',
    text: 'Anyone interested in forming a study group for data structures? Meeting twice a week on Zoom',
    timestamp: '11:00',
  },
  {
    username: 'Eve',
    text: 'Count me in! What topics are you covering?',
    timestamp: '11:02',
  },
  {
    username: 'Diana',
    text: 'Trees, graphs, heaps, and hash tables. Planning to do practice problems together',
    timestamp: '11:03',
  },

  // Question
  {
    username: 'Bob',
    text: 'Quick poll: tabs or spaces? 🤔',
    timestamp: '11:30',
  },
  {
    username: 'Alice',
    text: 'Spaces! 2 spaces specifically',
    timestamp: '11:31',
  },
  {
    username: 'Charlie',
    text: 'Tabs all the way',
    timestamp: '11:31',
  },
  {
    username: 'Frank',
    text: 'I use whatever the project uses lol',
    timestamp: '11:32',
  },

  // Another GIF
  {
    username: 'Eve',
    text: 'https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif',
    timestamp: '11:35',
    gifUrl: 'https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif',
  },

  // Resource recommendation
  {
    username: 'Alice',
    text: 'If you\'re struggling with Big O notation, check out "Big O Cheat Sheet" - super helpful visual reference',
    timestamp: '12:00',
  },
  {
    username: 'Bob',
    text: 'That site saved me during my algorithms exam! 📚',
    timestamp: '12:02',
  },

  // Grouped messages showcase
  {
    username: 'Charlie',
    text: 'Just finished my first full-stack app!',
    timestamp: '12:30',
  },
  {
    username: 'Charlie',
    text: 'Used React + Node.js + PostgreSQL',
    timestamp: '12:30',
  },
  {
    username: 'Charlie',
    text: 'Deployed on Vercel and Heroku',
    timestamp: '12:31',
  },
  {
    username: 'Charlie',
    text: 'Feeling pretty proud right now 😊',
    timestamp: '12:31',
  },

  // Congratulations
  {
    username: 'Diana',
    text: 'That\'s awesome! Congrats! 🎊',
    timestamp: '12:32',
    replyTo: {
      id: 30,
      username: 'Charlie',
      text: 'Just finished my first full-stack app!',
    },
  },

  // Final GIF
  {
    username: 'Frank',
    text: 'https://media.giphy.com/media/d2Z9QYzA2aidiWn6/giphy.gif',
    timestamp: '12:35',
    gifUrl: 'https://media.giphy.com/media/d2Z9QYzA2aidiWn6/giphy.gif',
  },
];

export default DUMMY_MESSAGES;
