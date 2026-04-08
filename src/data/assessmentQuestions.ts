import { Question, BadgeLevel, BeltColor, PriorExperienceType } from '@/types/assessment';

export const pathQuestions = {
  journey: {
    question: "Where are you on your entrepreneurial/innovation journey?",
    mentorPrompt: "Tell me about where you are right now. Every journey starts somewhere beautiful.",
    options: [
      { id: 'unclear', label: "I want to move ahead but not clear on my idea", description: "I have the drive but still exploring what to build" },
      { id: 'starting', label: "Just getting started", description: "I have an idea or early-stage business" },
      { id: 'growing', label: "Growing & building", description: "I have traction and I'm scaling" },
      { id: 'scaling', label: "Preparing to Scale", description: "I'm preparing for major growth" },
      { id: 'raising', label: "I want to raise money and land bigger contracts", description: "Ready to secure significant capital and contracts" },
      { id: 'pivoting', label: "Pivoting or reinventing", description: "I'm transforming my business" },
    ]
  },
  mindset: {
    question: "I am…",
    mentorPrompt: "Where are you at on taking next steps?",
    options: [
      { id: 'exploring', label: "Exploring options", description: "I want to understand what's possible" },
      { id: 'ready_unclear', label: "Ready to act but not sure the pathway", description: "Motivated but need direction and support" },
      { id: 'ready', label: "Ready to act", description: "I know what I need, ready to execute" },
      { id: 'urgent', label: "Need this now", description: "I have an immediate opportunity or deadline" },
    ]
  },
  whyHere: {
    question: "Why are you here?",
    mentorPrompt: "Help me understand what brought you here today. Select all that apply.",
    multiSelect: true,
    options: [
      { id: 'curious', label: "I am curious" },
      { id: 'support_movement', label: "I want to support and be part of the movement" },
      { id: 'learn', label: "I want to learn" },
      { id: 'connect', label: "I want to connect with others moving the needle" },
      { id: 'grow_together', label: "I want to grow together with a trusted community" },
      { id: 'capital_access', label: "I am interested in positioning for capital access" },
      { id: 'board_opportunities', label: "I am interested in board opportunities" },
      { id: 'proven_pathway', label: "I need a proven pathway to learn and find opportunities" },
      { id: 'grow_faster', label: "I need to grow faster than I am today" },
      { id: 'make_money', label: "I need to make money" },
      { id: 'need_help', label: "I just need help!" },
      { id: 'all_above', label: "All of the above" },
      { id: 'other', label: "Other" },
    ]
  },
  focus: {
    question: "What would move the needle most for you right now?",
    mentorPrompt: "If we could unlock just one thing for you today, what would make the biggest difference?",
    options: [
      { id: 'funding', label: "Access to funding", description: "Capital, investors, grants" },
      { id: 'community', label: "Access to a like-minded community", description: "Peer support, collaboration" },
      { id: 'operations', label: "Stronger operations", description: "Systems, processes, efficiency" },
      { id: 'leadership', label: "Leadership growth", description: "Skills, confidence, executive presence" },
      { id: 'visibility', label: "Market visibility", description: "Branding, network, recognition" },
      { id: 'partners', label: "Finding Partners", description: "Mentors, co-founder, tech help" },
      { id: 'all', label: "All of the above", description: "I need comprehensive support" },
    ]
  }
};

export const assessmentQuestions: Question[] = [
  {
    id: 'q1',
    category: 'business',
    question: "How long has your business been operating?",
    mentorPrompt: "Let's start with the basics. How long have you been building this dream?",
    options: [
      { label: "Pre-launch / Idea stage", value: 1 },
      { label: "Less than 1 year", value: 2 },
      { label: "1-3 years", value: 3 },
      { label: "3-5 years", value: 4 },
      { label: "5+ years", value: 5 },
    ]
  },
  {
    id: 'q2',
    category: 'business',
    question: "What's your current annual revenue?",
    mentorPrompt: "Revenue tells part of the story. Where are you right now?",
    options: [
      { label: "Pre-revenue", value: 1 },
      { label: "Under $50K", value: 2 },
      { label: "$50K - $250K", value: 3 },
      { label: "$250K - $1M", value: 4 },
      { label: "$1M+", value: 5 },
    ]
  },
  {
    id: 'q3',
    category: 'experience',
    question: "Have you raised external funding before?",
    mentorPrompt: "The funding journey is unique for everyone.",
    options: [
      { label: "No, and I'm not sure how", value: 1 },
      { label: "No, but I understand the process", value: 2 },
      { label: "Yes, from friends/family", value: 3 },
      { label: "Yes, from angels/grants", value: 4 },
      { label: "Yes, institutional funding (VC/PE)", value: 5 },
    ]
  },
  {
    id: 'q3b',
    category: 'experience',
    question: "What best describes your prior professional experience?",
    mentorPrompt: "Your past experience shapes your future potential.",
    options: [
      { label: "This is my first venture", value: 1 },
      { label: "I've founded businesses before (no major exit)", value: 3 },
      { label: "I'm a serial entrepreneur who raised capital and had an exit", value: 5 },
      { label: "I was a corporate executive responsible for P&L over $10M", value: 5 },
      { label: "None of these apply to me", value: 2 },
    ]
  },
  {
    id: 'q3c',
    category: 'experience',
    question: "What was the highest revenue level of your prior venture/exit?",
    mentorPrompt: "This helps us understand the scale of your previous success.",
    options: [
      { label: "Pre-revenue or under $50K", value: 1 },
      { label: "$50K - $250K", value: 2 },
      { label: "$250K - $1M", value: 3 },
      { label: "$1M - $10M", value: 4 },
      { label: "$10M+", value: 5 },
    ]
  },
  {
    id: 'q4',
    category: 'goals',
    question: "What is YOUR goal for the business?",
    mentorPrompt: "Let's talk about your vision. What's the dream?",
    options: [
      { label: "I'm not sure yet", value: 1 },
      { label: "Provide for myself and/or my family", value: 2 },
      { label: "Build a lifestyle business", value: 2 },
      { label: "See how big I can get this", value: 3 },
      { label: "Fund and scale it", value: 4 },
      { label: "Sell it one day", value: 4 },
      { label: "Creating legacy - plan to hold onto it", value: 5 },
    ]
  },
  {
    id: 'q5',
    category: 'roadblocks',
    question: "What's your biggest challenge right now?",
    mentorPrompt: "Every founder faces obstacles. What's standing between you and your next level?",
    options: [
      { label: "Finding the right customers", value: 2 },
      { label: "Managing cash flow", value: 3 },
      { label: "Building the right team", value: 3 },
      { label: "Accessing capital", value: 4 },
      { label: "Scaling operations", value: 4 },
      { label: "Confidence and clarity", value: 2 },
      { label: "All of the above", value: 3 },
    ]
  },
  {
    id: 'q6',
    category: 'superpowers',
    question: "What do people most often praise you for?",
    mentorPrompt: "Now let's talk about your strengths. What's your superpower?",
    options: [
      { label: "Creative vision", value: 3 },
      { label: "Strategic thinking", value: 4 },
      { label: "Building relationships", value: 4 },
      { label: "Executing with excellence", value: 4 },
      { label: "Inspiring others", value: 5 },
    ]
  },
  {
    id: 'q7',
    category: 'superpowers',
    question: "How confident are you pitching your business?",
    mentorPrompt: "You're given a last-minute opportunity to pitch. What's your instinct?",
    options: [
      { label: "I avoid it when possible", value: 1 },
      { label: "I'm nervous but can do it", value: 2 },
      { label: "I'm comfortable with practice", value: 3 },
      { label: "I'm confident and clear", value: 4 },
      { label: "I thrive in the spotlight", value: 5 },
    ]
  },
  {
    id: 'q8',
    category: 'gaps',
    question: "Which skill would accelerate your growth most?",
    mentorPrompt: "What skill, if you mastered it, would change everything?",
    options: [
      { label: "Financial management", value: 3 },
      { label: "Sales and negotiation", value: 3 },
      { label: "Marketing and branding", value: 3 },
      { label: "Leadership and management", value: 4 },
      { label: "Strategic planning", value: 4 },
    ]
  },
  {
    id: 'q9',
    category: 'gaps',
    question: "Where would you consider your network to be today?",
    mentorPrompt: "Your network is your net worth. Let's understand where you're at.",
    options: [
      { label: "I'm just starting to build it", value: 1 },
      { label: "I have a small but growing network", value: 2 },
      { label: "I have solid local connections", value: 3 },
      { label: "I'm well-connected in my industry", value: 4 },
      { label: "I have access to top-tier networks", value: 5 },
    ]
  },
];

// Map revenue values to belt colors
const revenueToBelt = (value: number): BeltColor => {
  if (value >= 5) return 'black';
  if (value >= 4) return 'purple';
  if (value >= 3) return 'green';
  if (value >= 2) return 'orange';
  return 'yellow';
};

export const calculateBadgeResult = (
  answers: { questionId: string; value: number; optionLabel?: string }[]
): {
  badge: BadgeLevel;
  belt: BeltColor;
  score: number;
  priorExperience: PriorExperienceType;
  priorExperienceLevel: BeltColor;
} => {
  const totalScore = answers.reduce((sum, a) => sum + a.value, 0);
  const maxScore = answers.length * 5;
  const percentage = (totalScore / maxScore) * 100;

  // Badge levels based on overall score (using new naming)
  let badge: BadgeLevel;
  if (percentage >= 90) badge = 'proven';
  else if (percentage >= 80) badge = 'scaling';
  else if (percentage >= 70) badge = 'deal_making';
  else if (percentage >= 60) badge = 'owning';
  else if (percentage >= 50) badge = 'growing';
  else if (percentage >= 35) badge = 'rising';
  else badge = 'emerging';

  // Belt colors based on category scores
  const categoryScores: Record<string, number[]> = {};
  answers.forEach(a => {
    const question = assessmentQuestions.find(q => q.id === a.questionId);
    if (question) {
      if (!categoryScores[question.category]) categoryScores[question.category] = [];
      categoryScores[question.category].push(a.value);
    }
  });

  const avgCategoryScore = Object.values(categoryScores).map(
    scores => scores.reduce((a, b) => a + b, 0) / scores.length
  );
  const avgScore = avgCategoryScore.length > 0 
    ? avgCategoryScore.reduce((a, b) => a + b, 0) / avgCategoryScore.length 
    : 2.5;

  let belt: BeltColor;
  if (avgScore >= 4.5) belt = 'black';
  else if (avgScore >= 4) belt = 'purple';
  else if (avgScore >= 3.5) belt = 'blue';
  else if (avgScore >= 3) belt = 'green';
  else if (avgScore >= 2.5) belt = 'orange';
  else if (avgScore >= 2) belt = 'yellow';
  else belt = 'white';

  // Determine prior experience type from q3b answer
  const priorExpAnswer = answers.find(a => a.questionId === 'q3b');
  let priorExperience: PriorExperienceType = 'none';

  if (priorExpAnswer?.optionLabel) {
    if (priorExpAnswer.optionLabel.includes('serial entrepreneur') && priorExpAnswer.optionLabel.includes('exit')) {
      priorExperience = 'serial_entrepreneur_exit';
    } else if (priorExpAnswer.optionLabel.includes('corporate executive') && priorExpAnswer.optionLabel.includes('P&L')) {
      priorExperience = 'executive_pnl';
    }
  }

  // Determine prior experience level from q3c answer
  const priorLevelAnswer = answers.find(a => a.questionId === 'q3c');
  let priorExperienceLevel: BeltColor = 'white';

  if (priorExperience === 'serial_entrepreneur_exit' && priorLevelAnswer) {
    priorExperienceLevel = revenueToBelt(priorLevelAnswer.value);
  } else if (priorExperience === 'executive_pnl') {
    priorExperienceLevel = 'black';
  }

  return { badge, belt, score: Math.round(percentage), priorExperience, priorExperienceLevel };
};

export const getNetworkUserType = (priorExperience: PriorExperienceType): string => {
  switch (priorExperience) {
    case 'serial_entrepreneur_exit':
      return 'entrepreneur_proven';
    case 'executive_pnl':
      return 'entrepreneur_executive';
    default:
      return 'entrepreneur_first_time';
  }
};
