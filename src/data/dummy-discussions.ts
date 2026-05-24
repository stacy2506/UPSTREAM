/**
 * DUMMY DATA - Discussion Rooms
 * Remove for production and replace with real API calls
 */

import { DiscussionRoom, DiscussionSuggestion, DiscussionPost } from '../types/discussion';

// Active discussion rooms
export const DUMMY_DISCUSSIONS: DiscussionRoom[] = [
  {
    id: 'disc-1',
    title: 'P vs NP: Is there a polynomial solution?',
    description: 'Deep dive into the millennium problem and recent attempts',
    tags: ['algorithms', 'complexity', 'theory'],
    roomId: 'compsci',
    creatorUsername: 'AlgoMaster',
    createdAt: new Date(Date.now() - 25 * 60000).toISOString(), // 25 mins ago
    expiresAt: new Date(Date.now() + 35 * 60000).toISOString(), // 35 mins from now
    activeParticipants: 12,
    status: 'active',
  },
  {
    id: 'disc-2',
    title: 'Quantum Computing: Breaking RSA Encryption',
    description: 'Discussing the timeline and implications of quantum supremacy',
    tags: ['quantum', 'cryptography', 'security'],
    roomId: 'compsci',
    creatorUsername: 'QuantumDev',
    createdAt: new Date(Date.now() - 10 * 60000).toISOString(),
    expiresAt: new Date(Date.now() + 50 * 60000).toISOString(),
    activeParticipants: 8,
    status: 'active',
  },
  {
    id: 'disc-3',
    title: 'Clean Architecture vs Domain-Driven Design',
    description: 'Best practices for enterprise software architecture',
    tags: ['architecture', 'design-patterns', 'enterprise'],
    roomId: 'compsci',
    creatorUsername: 'CodeArchitect',
    createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
    expiresAt: new Date(Date.now() + 55 * 60000).toISOString(),
    activeParticipants: 15,
    status: 'active',
  },
  {
    id: 'disc-4',
    title: 'Thermodynamics of Black Holes',
    description: 'Exploring Hawking radiation and the information paradox',
    tags: ['cosmology', 'thermodynamics', 'hawking'],
    roomId: 'physics',
    creatorUsername: 'AstroPhysicist',
    createdAt: new Date(Date.now() - 40 * 60000).toISOString(),
    expiresAt: new Date(Date.now() + 20 * 60000).toISOString(),
    activeParticipants: 6,
    status: 'active',
  },
  {
    id: 'disc-5',
    title: 'Organic Chemistry: Reaction Mechanisms',
    description: 'Arrow-pushing and understanding electron flow',
    tags: ['organic', 'mechanisms', 'synthesis'],
    roomId: 'chemistry',
    creatorUsername: 'ChemistryProf',
    createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
    expiresAt: new Date(Date.now() + 45 * 60000).toISOString(),
    activeParticipants: 9,
    status: 'active',
  },
];

// Suggested discussion topics (can be voted on)
export const DUMMY_SUGGESTIONS: DiscussionSuggestion[] = [
  {
    id: 'sug-1',
    title: 'Rust vs C++: Memory Safety Without Garbage Collection',
    description: 'Comparing ownership models and performance implications',
    tags: ['rust', 'cpp', 'memory-safety'],
    roomId: 'compsci',
    suggestedBy: 'RustEnthusiast',
    createdAt: new Date(Date.now() - 2 * 60 * 60000).toISOString(),
    votes: 23,
    votedBy: ['RustEnthusiast', 'CodeMaster', 'MemorySafe', 'DevOps42'],
  },
  {
    id: 'sug-2',
    title: 'Graph Neural Networks for Molecular Property Prediction',
    description: 'How GNNs are revolutionizing drug discovery',
    tags: ['ml', 'graphs', 'chemistry'],
    roomId: 'compsci',
    suggestedBy: 'MLResearcher',
    createdAt: new Date(Date.now() - 3 * 60 * 60000).toISOString(),
    votes: 18,
    votedBy: ['MLResearcher', 'DataScience101', 'NeuralNinja'],
  },
  {
    id: 'sug-3',
    title: 'WebAssembly: The Future of Web Performance?',
    description: 'Exploring WASM capabilities beyond browser use cases',
    tags: ['wasm', 'performance', 'web'],
    roomId: 'compsci',
    suggestedBy: 'WebDevPro',
    createdAt: new Date(Date.now() - 60 * 60000).toISOString(),
    votes: 31,
    votedBy: ['WebDevPro', 'JavaScriptGuru', 'PerformanceGeek', 'BrowserHacker', 'WASMFan'],
  },
  {
    id: 'sug-4',
    title: 'String Theory vs Loop Quantum Gravity',
    description: 'Comparing approaches to quantum gravity',
    tags: ['quantum-gravity', 'theory', 'cosmology'],
    roomId: 'physics',
    suggestedBy: 'TheoreticalPhysicist',
    createdAt: new Date(Date.now() - 4 * 60 * 60000).toISOString(),
    votes: 14,
    votedBy: ['TheoreticalPhysicist', 'QuantumMech', 'StringTheory101'],
  },
  {
    id: 'sug-5',
    title: 'Calculus of Variations: From Physics to Optimal Control',
    description: 'Applications in mechanics, economics, and engineering',
    tags: ['calculus', 'optimization', 'physics'],
    roomId: 'mathematics',
    suggestedBy: 'MathGenius',
    createdAt: new Date(Date.now() - 5 * 60 * 60000).toISOString(),
    votes: 9,
    votedBy: ['MathGenius', 'PhysicsStudent', 'EngineerPro'],
  },
];

// Discussion posts (for active discussions)
export const DUMMY_DISCUSSION_POSTS: DiscussionPost[] = [
  // Posts for "P vs NP" discussion
  {
    id: 'post-1',
    discussionId: 'disc-1',
    username: 'AlgoMaster',
    content: 'Let\'s start with the basics: P represents problems solvable in polynomial time, while NP problems can be *verified* in polynomial time. The question is: does P = NP?\n\nMy take: probably not, but proving it is extraordinarily difficult.',
    timestamp: new Date(Date.now() - 24 * 60000).toISOString(),
    level: 0,
    upvotes: 5,
    downvotes: 0,
  },
  {
    id: 'post-2',
    discussionId: 'disc-1',
    username: 'ComplexityTheory',
    content: 'Great starting point! I think the key insight is that we have thousands of NP-complete problems, and if ANY of them has a polynomial solution, then P = NP.\n\nTraveling Salesman, 3-SAT, Clique... pick your poison 🎯',
    timestamp: new Date(Date.now() - 22 * 60000).toISOString(),
    replyTo: 'post-1',
    level: 1,
    upvotes: 3,
    downvotes: 0,
  },
  {
    id: 'post-3',
    discussionId: 'disc-1',
    username: 'CSStudent',
    content: 'But hasn\'t there been recent work on approximation algorithms? Even if we can\'t solve NP-complete problems exactly in polynomial time, we can get pretty close...',
    timestamp: new Date(Date.now() - 20 * 60000).toISOString(),
    replyTo: 'post-2',
    level: 2,
    upvotes: 2,
    downvotes: 0,
  },
  {
    id: 'post-4',
    discussionId: 'disc-1',
    username: 'TheoreticalCS',
    content: '**Approximation algorithms are different!**\n\nThey give you solutions that are "close enough" but not exact. For P vs NP, we need *exact* polynomial-time solutions.\n\n```python\n# Example: 2-approximation for Vertex Cover\ndef vertex_cover_approx(graph):\n    cover = set()\n    edges = graph.edges.copy()\n    while edges:\n        u, v = edges.pop()\n        cover.add(u)\n        cover.add(v)\n        edges = [(x,y) for x,y in edges if x not in {u,v} and y not in {u,v}]\n    return cover\n```\n\nThis runs in polynomial time but gives at most 2× the optimal solution.',
    timestamp: new Date(Date.now() - 18 * 60000).toISOString(),
    replyTo: 'post-3',
    level: 3,
    upvotes: 7,
    downvotes: 0,
  },
  {
    id: 'post-5',
    discussionId: 'disc-1',
    username: 'MathProof',
    content: 'The million dollar question! 💰\n\nPersonally, I believe P ≠ NP because if P = NP, it would mean:\n- Proving theorems is as easy as verifying them\n- Breaking encryption is trivial\n- Creativity and verification are equivalent\n\nThat seems... unlikely?',
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    level: 0,
    upvotes: 4,
    downvotes: 1,
  },

  // Posts for "Quantum Computing" discussion
  {
    id: 'post-6',
    discussionId: 'disc-2',
    username: 'QuantumDev',
    content: '# Quantum Threat to RSA\n\nShor\'s algorithm can factor large numbers in polynomial time on a quantum computer:\n\n$$ T(n) = O(n^3) $$\n\nCompare to classical factoring:\n\n$$ T(n) = O(e^{(64/9)^{1/3} n^{1/3} (\\ln n)^{2/3}}) $$\n\n**When** will we have quantum computers powerful enough?',
    timestamp: new Date(Date.now() - 9 * 60000).toISOString(),
    level: 0,
    upvotes: 6,
    downvotes: 0,
  },
  {
    id: 'post-7',
    discussionId: 'disc-2',
    username: 'CryptoExpert',
    content: 'Current estimates: 10-15 years for breaking 2048-bit RSA.\n\nBut we\'re already transitioning to post-quantum cryptography:\n- Lattice-based: NTRU, Kyber\n- Code-based: McEliece\n- Hash-based signatures: SPHINCS+\n\nNIST already standardized these!',
    timestamp: new Date(Date.now() - 7 * 60000).toISOString(),
    replyTo: 'post-6',
    level: 1,
    upvotes: 4,
    downvotes: 0,
  },

  // Posts for "Clean Architecture" discussion
  {
    id: 'post-8',
    discussionId: 'disc-3',
    username: 'CodeArchitect',
    content: '**Clean Architecture (Uncle Bob)**\n\n```\nEntities → Use Cases → Interface Adapters → Frameworks\n```\n\nKey: Dependencies point inward. Business logic doesn\'t know about UI/DB.\n\n**DDD (Eric Evans)**\n\nFocus on:\n- Ubiquitous Language\n- Bounded Contexts  \n- Aggregates & Entities\n- Domain Events\n\nThoughts on which to use when?',
    timestamp: new Date(Date.now() - 4 * 60000).toISOString(),
    level: 0,
    upvotes: 8,
    downvotes: 0,
  },
  {
    id: 'post-9',
    discussionId: 'disc-3',
    username: 'EnterpriseArchitect',
    content: 'They\'re complementary!\n\nClean Architecture = **structural pattern**\nDDD = **strategic design approach**\n\nUse both: DDD for modeling your domain, Clean Architecture for organizing the code.\n\nI\'ve used this combo on 3 large projects. Works great! 🚀',
    timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
    replyTo: 'post-8',
    level: 1,
    upvotes: 5,
    downvotes: 0,
  },
];

export default {
  discussions: DUMMY_DISCUSSIONS,
  suggestions: DUMMY_SUGGESTIONS,
  posts: DUMMY_DISCUSSION_POSTS,
};
