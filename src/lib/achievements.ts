export interface AchievementTier {
  id: 'explorer' | 'beginner' | 'learner' | 'enthusiast' | 'expert' | 'champion';
  range: string;
  minScore: number;
  maxScore: number;
  title: string;
  imageSrc: string;
  imageAlt: string;
  message: string;
  gradientClass: string;
  badgeBgClass: string;
  scoreColorClass: string;
  ringClass: string;
  accentHex: string;
  showConfetti: boolean;
}

export const ACHIEVEMENT_TIERS: AchievementTier[] = [
  {
    id: 'explorer',
    range: '0-20',
    minScore: 0,
    maxScore: 20,
    title: 'AI Explorer',
    imageSrc: '/images/achievements/explorer.jpg',
    imageAlt: '3D adventure compass illustration for AI Explorer',
    message:
      "Every great discovery starts with curiosity! Keep exploring the exciting world of AI, and you're off to a wonderful start!",
    gradientClass: 'from-teal-500 via-emerald-500 to-cyan-500',
    badgeBgClass: 'bg-teal-600 text-white',
    scoreColorClass: 'text-teal-700',
    ringClass: 'ring-teal-200 border-teal-200',
    accentHex: '#0d9488',
    showConfetti: false,
  },
  {
    id: 'beginner',
    range: '21-40',
    minScore: 21,
    maxScore: 40,
    title: 'AI Beginner',
    imageSrc: '/images/achievements/beginner.jpg',
    imageAlt: '3D glowing light bulb illustration for AI Beginner',
    message:
      "Bright ideas are sparking! You're lighting up your AI journey and discovering how smart technology works!",
    gradientClass: 'from-amber-400 via-orange-400 to-yellow-500',
    badgeBgClass: 'bg-amber-500 text-white',
    scoreColorClass: 'text-amber-600',
    ringClass: 'ring-amber-200 border-amber-200',
    accentHex: '#d97706',
    showConfetti: false,
  },
  {
    id: 'learner',
    range: '41-60',
    minScore: 41,
    maxScore: 60,
    title: 'AI Learner',
    imageSrc: '/images/achievements/learner.jpg',
    imageAlt: '3D glowing digital brain illustration for AI Learner',
    message:
      'Awesome progress! Your digital thinking skills are growing stronger with every AI concept you unlock!',
    gradientClass: 'from-violet-600 via-purple-600 to-cyan-500',
    badgeBgClass: 'bg-violet-600 text-white',
    scoreColorClass: 'text-violet-700',
    ringClass: 'ring-violet-200 border-violet-200',
    accentHex: '#7c3aed',
    showConfetti: false,
  },
  {
    id: 'enthusiast',
    range: '61-80',
    minScore: 61,
    maxScore: 80,
    title: 'AI Enthusiast',
    imageSrc: '/images/achievements/enthusiast.jpg',
    imageAlt: '3D colourful rocket illustration for AI Enthusiast',
    message:
      'Ready for liftoff! You have an impressive grasp of Artificial Intelligence and how it powers everyday life!',
    gradientClass: 'from-blue-600 via-indigo-600 to-sky-500',
    badgeBgClass: 'bg-blue-600 text-white',
    scoreColorClass: 'text-blue-700',
    ringClass: 'ring-blue-200 border-blue-200',
    accentHex: '#2563eb',
    showConfetti: false,
  },
  {
    id: 'expert',
    range: '81-90',
    minScore: 81,
    maxScore: 90,
    title: 'AI Expert',
    imageSrc: '/images/achievements/expert.jpg',
    imageAlt: '3D gleaming achievement medal illustration for AI Expert',
    message:
      'Outstanding achievement! Your sharp AI knowledge and problem-solving skills truly shine!',
    gradientClass: 'from-indigo-700 via-blue-700 to-purple-600',
    badgeBgClass: 'bg-indigo-700 text-white',
    scoreColorClass: 'text-indigo-700',
    ringClass: 'ring-indigo-300 border-indigo-300',
    accentHex: '#4338ca',
    showConfetti: true,
  },
  {
    id: 'champion',
    range: '91-100',
    minScore: 91,
    maxScore: 100,
    title: 'AI Champion',
    imageSrc: '/images/achievements/champion.jpg',
    imageAlt: '3D golden championship trophy illustration for AI Champion',
    message:
      "Phenomenal mastery! You're an unstoppable AI Champion, ready to imagine, innovate, and inspire the future!",
    gradientClass: 'from-amber-500 via-orange-500 to-rose-500',
    badgeBgClass: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
    scoreColorClass: 'text-amber-600',
    ringClass: 'ring-amber-300 border-amber-300',
    accentHex: '#d97706',
    showConfetti: true,
  },
];

export function getAchievementTier(score: number): AchievementTier {
  const found = ACHIEVEMENT_TIERS.find(
    (tier) => score >= tier.minScore && score <= tier.maxScore
  );
  return found ?? ACHIEVEMENT_TIERS[0];
}
