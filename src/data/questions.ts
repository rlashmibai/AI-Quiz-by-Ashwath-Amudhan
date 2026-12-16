export type QuestionType =
  | 'text'
  | 'true-false'
  | 'image-question'
  | 'visual-puzzle'
  | 'image-options'
  | 'captcha-grid'
  | 'captcha-pairs'
  | 'captcha-sequence';

export interface QuizImage {
  src: string;
  alt: string;
}

export interface QuizOption {
  text: string;
  image?: QuizImage;
}

export interface CaptchaGridTile {
  id: string;
  label: string;
  imageSrc?: string;
  isCorrect: boolean;
}

export interface CaptchaPairItem {
  id: string;
  label: string;
  logoSrc?: string;
  matchId: string;
}

export interface CaptchaSequenceStep {
  id: string;
  label: string;
  subtitle?: string;
  imageSrc?: string;
  orderIndex: number;
}

export interface QuizQuestion {
  id: number;
  type: QuestionType;
  isBonus?: boolean;
  question: string;
  instruction?: string;
  questionImage?: QuizImage;
  options: QuizOption[];
  correctIndex: number;
  hint?: string;
  explanation?: string;
  // Grid CAPTCHA fields
  gridTheme?: 'purple-blue' | 'dark-neon' | 'blue-captcha';
  gridTiles?: CaptchaGridTile[];
  // Pairs CAPTCHA fields
  pairsLeftTitle?: string;
  pairsRightTitle?: string;
  leftPairs?: CaptchaPairItem[];
  rightPairs?: Array<{ id: string; label: string; logoSrc?: string }>;
  // Sequence CAPTCHA fields
  sequenceTitle?: string;
  sequenceSteps?: CaptchaSequenceStep[];
}

/**
 * Editable Quiz Questions File
 * ----------------------------
 * - Put any local quiz images inside `public/images/`
 * - Reference them with `/images/...`
 */
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // 1. Normal Question
  {
    id: 1,
    type: 'text',
    question: 'What does AI stand for?',
    options: [
      { text: 'A. Automated Information' },
      { text: 'B. Artificial Intelligence' },
      { text: 'C. Advanced Internet' },
      { text: 'D. Automatic Innovation' },
    ],
    correctIndex: 1,
    hint: 'Think about smart machines made by humans (not natural!) that can learn and solve problems.',
    explanation:
      'Artificial Intelligence enables computers to perform tasks that usually require human intelligence, such as learning, reasoning, and recognizing patterns.',
  },
  // 2. CAPTCHA: Generative AI Logo Grid
  {
    id: 11,
    type: 'captcha-grid',
    gridTheme: 'purple-blue',
    question: 'Can you identify the Generative AI tools by their logos?',
    instruction: 'Select all the logos that represent Generative AI tools.',
    options: [],
    correctIndex: 0,
    hint: 'Look for 5 AI chatbots and image creators, and skip everyday office apps, operating systems, or media players.',
    explanation:
      'ChatGPT, Google Gemini, Claude, Midjourney, and DeepSeek are Generative AI tools, while Excel, Windows, PowerPoint, and VLC are traditional software applications.',
    gridTiles: [
      { id: 'logo-chatgpt', label: 'ChatGPT', imageSrc: '/images/logos/chatgpt.svg', isCorrect: true },
      { id: 'logo-gemini', label: 'Google Gemini', imageSrc: '/images/logos/gemini.svg', isCorrect: true },
      { id: 'logo-claude', label: 'Claude', imageSrc: '/images/logos/claude.svg', isCorrect: true },
      { id: 'logo-midjourney', label: 'Midjourney', imageSrc: '/images/logos/midjourney.svg', isCorrect: true },
      { id: 'logo-deepseek', label: 'DeepSeek', imageSrc: '/images/logos/deepseek.svg', isCorrect: true },
      { id: 'logo-excel', label: 'Microsoft Excel', imageSrc: '/images/logos/excel.svg', isCorrect: false },
      { id: 'logo-windows', label: 'Microsoft Windows', imageSrc: '/images/logos/windows.svg', isCorrect: false },
      { id: 'logo-powerpoint', label: 'Microsoft PowerPoint', imageSrc: '/images/logos/powerpoint.svg', isCorrect: false },
      { id: 'logo-vlc', label: 'VLC Media Player', imageSrc: '/images/logos/vlc.svg', isCorrect: false },
    ],
  },
  // 3. Normal Question
  {
    id: 2,
    type: 'text',
    question: 'In which year was Artificial Intelligence formally established as a field of study?',
    options: [
      { text: 'A. 1956' },
      { text: 'B. 1995' },
      { text: 'C. 2005' },
      { text: 'D. 2022' },
    ],
    correctIndex: 0,
    hint: 'AI research began much earlier than modern smartphones, back in the mid-1950s at the Dartmouth Conference.',
    explanation:
      'AI was formally founded as an academic discipline at the Dartmouth Conference in the summer of 1956.',
  },
  // 4. CAPTCHA: Connect-the-Pairs
  {
    id: 12,
    type: 'captcha-pairs',
    question: 'Match the AI tool with its company',
    instruction: 'Tap an AI tool on the left, then tap its creator company on the right.',
    options: [],
    correctIndex: 0,
    hint: 'Start with the easiest clues: think about which search giant built Gemini, and which parent company owns Facebook and Llama.',
    explanation:
      'ChatGPT is built by OpenAI, Gemini by Google, Claude by Anthropic, and Llama by Meta.',
    leftPairs: [
      { id: 'tool-chatgpt', label: 'ChatGPT', logoSrc: '/images/logos/chatgpt.svg', matchId: 'co-openai' },
      { id: 'tool-gemini', label: 'Gemini', logoSrc: '/images/logos/gemini.svg', matchId: 'co-google' },
      { id: 'tool-claude', label: 'Claude', logoSrc: '/images/logos/claude.svg', matchId: 'co-anthropic' },
      { id: 'tool-llama', label: 'Llama', logoSrc: '/images/logos/llama.svg', matchId: 'co-meta' },
    ],
    rightPairs: [
      { id: 'co-meta', label: 'Meta', logoSrc: '/images/logos/meta.svg' },
      { id: 'co-anthropic', label: 'Anthropic', logoSrc: '/images/logos/anthropic.svg' },
      { id: 'co-openai', label: 'OpenAI', logoSrc: '/images/logos/openai.svg' },
      { id: 'co-google', label: 'Google', logoSrc: '/images/logos/google.svg' },
    ],
  },
  // 5. Normal Question
  {
    id: 3,
    type: 'text',
    question: 'Who coined the term "Artificial Intelligence" (AI)?',
    options: [
      { text: 'A. Elon Musk' },
      { text: 'B. Bill Gates' },
      { text: 'C. John McCarthy' },
      { text: 'D. Steve Jobs' },
    ],
    correctIndex: 2,
    hint: 'He was a pioneering computer scientist in the 1950s, not one of today’s famous tech company founders.',
    explanation:
      'Computer scientist John McCarthy coined the term "Artificial Intelligence" in 1955 and helped organize the 1956 Dartmouth Conference.',
  },
  // 6. CAPTCHA: Sequence-Based AI Training
  {
    id: 13,
    type: 'captcha-sequence',
    question: 'How is an AI model trained?',
    instruction: 'Arrange the following steps in the correct sequence.',
    options: [],
    correctIndex: 0,
    hint: 'Think of studying for a test: first gather your books, organize your notes, practice studying, and finally check how well you learned.',
    explanation:
      'Building an AI model follows a clear pipeline: Collect data, Prepare data, Train the model, and Evaluate the model.',
    sequenceSteps: [
      {
        id: 'step-collect',
        label: 'Collect data',
        imageSrc: '/images/captcha/seq-collect.jpg',
        orderIndex: 0,
      },
      {
        id: 'step-prepare',
        label: 'Prepare data',
        imageSrc: '/images/captcha/seq-prepare.jpg',
        orderIndex: 1,
      },
      {
        id: 'step-train',
        label: 'Train the model',
        imageSrc: '/images/captcha/seq-train.jpg',
        orderIndex: 2,
      },
      {
        id: 'step-evaluate',
        label: 'Evaluate the model',
        imageSrc: '/images/captcha/seq-evaluate.jpg',
        orderIndex: 3,
      },
    ],
  },
  // 7. Normal Question
  {
    id: 8,
    type: 'text',
    question: 'What is an instruction or question given to an AI tool called?',
    options: [
      { text: 'A. Password' },
      { text: 'B. Command' },
      { text: 'C. Prompt' },
      { text: 'D. Search' },
    ],
    correctIndex: 2,
    hint: 'It starts with the letter "P" and means nudging or asking an AI what to write, answer, or create.',
    explanation:
      'A prompt is the text, question, or instruction you type to guide an AI tool toward the response you want.',
  },
  // 8. CAPTCHA: Dark Futuristic Text Terminology
  {
    id: 14,
    type: 'captcha-grid',
    gridTheme: 'dark-neon',
    question: 'Identify AI terminology.',
    instruction: 'Select all applicable tiles.',
    options: [],
    correctIndex: 0,
    hint: 'Pick the 5 terms about how AI thinks, learns, and talks, and skip hardware cables, ports, and wireless standards.',
    explanation:
      'Hallucination, LLM, Neural Network, Prompt and Machine Learning are commonly used AI terms.',
    gridTiles: [
      { id: 'term-hallucination', label: 'Hallucination', isCorrect: true },
      { id: 'term-llm', label: 'LLM', isCorrect: true },
      { id: 'term-neural', label: 'Neural Network', isCorrect: true },
      { id: 'term-prompt', label: 'Prompt', isCorrect: true },
      { id: 'term-ml', label: 'Machine Learning', isCorrect: true },
      { id: 'term-bluetooth', label: 'Bluetooth', isCorrect: false },
      { id: 'term-hdmi', label: 'HDMI', isCorrect: false },
      { id: 'term-usb', label: 'USB', isCorrect: false },
      { id: 'term-ethernet', label: 'Ethernet', isCorrect: false },
    ],
  },
  // 9. Normal Question
  {
    id: 16,
    type: 'text',
    question: 'What does LLM stand for in Artificial Intelligence?',
    options: [
      { text: 'A. Local Learning Machine' },
      { text: 'B. Large Language Model' },
      { text: 'C. Long Logic Memory' },
      { text: 'D. Light Link Module' },
    ],
    correctIndex: 1,
    hint: 'These AI systems read huge amounts of text so they can understand and write human words and sentences.',
    explanation:
      'A Large Language Model (LLM) is an AI model trained on vast amounts of text so it can understand and generate human-like language.',
  },
  // 10. CAPTCHA: Real-World AI Image Grid
  {
    id: 15,
    type: 'captcha-grid',
    gridTheme: 'blue-captcha',
    question: 'Which of these uses Artificial Intelligence?',
    instruction: 'Select all applicable images.',
    options: [],
    correctIndex: 0,
    hint: 'Choose the 5 smart everyday features that learn patterns, predict, or understand speech and faces, rather than simple basic gadgets.',
    explanation:
      'Artificial Intelligence is already part of our everyday lives, from traffic predictions and entertainment recommendations to smartphone security and voice assistants.',
    gridTiles: [
      {
        id: 'ai-maps',
        label: 'Google Maps traffic predictions',
        imageSrc: '/images/captcha/maps.jpg',
        isCorrect: true,
      },
      {
        id: 'ai-netflix',
        label: 'Netflix movie recommendations',
        imageSrc: '/images/captcha/netflix.jpg',
        isCorrect: true,
      },
      {
        id: 'ai-faceid',
        label: 'Smartphone facial recognition',
        imageSrc: '/images/captcha/face-id.jpg',
        isCorrect: true,
      },
      {
        id: 'ai-spam',
        label: 'Email spam detection',
        imageSrc: '/images/captcha/email-spam.jpg',
        isCorrect: true,
      },
      {
        id: 'ai-voice',
        label: 'Smart voice assistant (Alexa or Siri)',
        imageSrc: '/images/captcha/voice-assistant.jpg',
        isCorrect: true,
      },
      {
        id: 'non-calc',
        label: 'Basic calculator',
        imageSrc: '/images/captcha/calculator.jpg',
        isCorrect: false,
      },
      {
        id: 'non-clock',
        label: 'Traditional wall clock',
        imageSrc: '/images/captcha/wall-clock.jpg',
        isCorrect: false,
      },
      {
        id: 'non-usb',
        label: 'USB flash drive',
        imageSrc: '/images/captcha/usb-drive.jpg',
        isCorrect: false,
      },
      {
        id: 'non-remote',
        label: 'TV remote control',
        imageSrc: '/images/captcha/tv-remote.jpg',
        isCorrect: false,
      },
    ],
  },
  // 11. CAPTCHA: Match AI Model Versions to Creator Companies (Batch 1 #2)
  {
    id: 17,
    type: 'captcha-pairs',
    question: 'Match each AI model version with the company that built it',
    instruction: 'Tap an AI model on the left, then tap its creator company on the right.',
    pairsLeftTitle: 'AI Models',
    pairsRightTitle: 'Companies',
    options: [],
    correctIndex: 0,
    hint: 'Google builds Gemini, and Meta (Facebook parent company) builds Llama.',
    explanation:
      'GPT-4o is built by OpenAI, Gemini 2.5 Pro by Google, Claude 3.5 Sonnet by Anthropic, and Llama 3 by Meta.',
    leftPairs: [
      { id: 'model-gpt4o', label: 'GPT-4o', logoSrc: '/images/logos/chatgpt.svg', matchId: 'co-openai' },
      { id: 'model-gemini25', label: 'Gemini 2.5 Pro', logoSrc: '/images/logos/gemini.svg', matchId: 'co-google' },
      { id: 'model-claude35', label: 'Claude 3.5 Sonnet', logoSrc: '/images/logos/claude.svg', matchId: 'co-anthropic' },
      { id: 'model-llama3', label: 'Llama 3', logoSrc: '/images/logos/llama.svg', matchId: 'co-meta' },
    ],
    rightPairs: [
      { id: 'co-meta', label: 'Meta', logoSrc: '/images/logos/meta.svg' },
      { id: 'co-anthropic', label: 'Anthropic', logoSrc: '/images/logos/anthropic.svg' },
      { id: 'co-openai', label: 'OpenAI', logoSrc: '/images/logos/openai.svg' },
      { id: 'co-google', label: 'Google', logoSrc: '/images/logos/google.svg' },
    ],
  },
  // 12. CAPTCHA: AI Privacy Check (Batch 2 #1)
  {
    id: 18,
    type: 'captcha-grid',
    gridTheme: 'dark-neon',
    question: 'Which details should you NEVER share in a public AI chat?',
    instruction: 'Select all private details you must keep secret.',
    options: [],
    correctIndex: 0,
    hint: 'Pick personal details that could identify you or unlock your accounts, and skip safe everyday topics.',
    explanation:
      'Never enter passwords, bank PINs, home addresses, school IDs, or personal phone numbers into public AI tools.',
    gridTiles: [
      { id: 'priv-address', label: 'Home address', isCorrect: true },
      { id: 'priv-pin', label: 'Bank PIN', isCorrect: true },
      { id: 'priv-password', label: 'Account password', isCorrect: true },
      { id: 'priv-id', label: 'School ID number', isCorrect: true },
      { id: 'priv-phone', label: 'Phone number', isCorrect: true },
      { id: 'safe-color', label: 'Favorite color', isCorrect: false },
      { id: 'safe-math', label: 'A math puzzle', isCorrect: false },
      { id: 'safe-space', label: 'Solar system facts', isCorrect: false },
      { id: 'safe-recipe', label: 'Pancake recipe', isCorrect: false },
    ],
  },
  // 13. CAPTCHA: Match AI Model to Its Superpower (Batch 1 #6)
  {
    id: 19,
    type: 'captcha-pairs',
    question: 'Match each specialized AI model to its superpower',
    instruction: 'Tap an AI model on the left, then tap what it does best on the right.',
    pairsLeftTitle: 'AI Models',
    pairsRightTitle: 'Superpowers',
    options: [],
    correctIndex: 0,
    hint: '"Whisper" listens to spoken voices, while Sora creates video and Midjourney creates images.',
    explanation:
      'Whisper transcribes speech to text, Sora turns text into video, Midjourney creates images, and DeepSeek-R1 focuses on reasoning and coding.',
    leftPairs: [
      { id: 'sp-whisper', label: 'Whisper', matchId: 'pow-speech' },
      { id: 'sp-sora', label: 'Sora', matchId: 'pow-video' },
      { id: 'sp-midjourney', label: 'Midjourney', logoSrc: '/images/logos/midjourney.svg', matchId: 'pow-image' },
      { id: 'sp-deepseek', label: 'DeepSeek-R1', logoSrc: '/images/logos/deepseek.svg', matchId: 'pow-code' },
    ],
    rightPairs: [
      { id: 'pow-code', label: 'Reasoning & Coding' },
      { id: 'pow-speech', label: 'Speech to Text' },
      { id: 'pow-image', label: 'Text to Image' },
      { id: 'pow-video', label: 'Text to Video' },
    ],
  },
  // 14. CAPTCHA: How an AI Chatbot Answers You (Batch 2 #3)
  {
    id: 20,
    type: 'captcha-sequence',
    sequenceTitle: 'Chatbot Flow CAPTCHA',
    question: 'How does an AI chatbot answer your prompt?',
    instruction: 'Arrange the 4 steps from start to finish.',
    options: [],
    correctIndex: 0,
    hint: 'First you ask a question, then the AI breaks your words into pieces, predicts a reply, and finally you check it!',
    explanation:
      'You type a prompt, the AI splits text into small tokens, predicts the best reply, and then you review and fact-check the answer.',
    sequenceSteps: [
      { id: 'chat-prompt', label: 'Type a prompt', subtitle: 'You ask a question', orderIndex: 0 },
      { id: 'chat-tokens', label: 'Split into tokens', subtitle: 'AI reads word chunks', orderIndex: 1 },
      { id: 'chat-predict', label: 'Predict best reply', subtitle: 'AI writes response', orderIndex: 2 },
      { id: 'chat-verify', label: 'Fact-check answer', subtitle: 'You review results', orderIndex: 3 },
    ],
  },
  // 15. CAPTCHA: AI Reality vs. Sci-Fi Myths (Batch 2 #4)
  {
    id: 21,
    type: 'captcha-grid',
    gridTheme: 'dark-neon',
    question: 'Which of these can real AI actually do today?',
    instruction: 'Select all real AI abilities and skip sci-fi myths.',
    options: [],
    correctIndex: 0,
    hint: 'Skip movie superpowers like reading minds or teleporting, and pick what AI software truly computes today.',
    explanation:
      'Today AI can translate languages, write code, help inspect medical scans, summarize books, and generate art, but it cannot read minds or feel human emotions.',
    gridTiles: [
      { id: 'real-translate', label: 'Translate languages', isCorrect: true },
      { id: 'real-code', label: 'Write computer code', isCorrect: true },
      { id: 'real-scan', label: 'Inspect X-ray scans', isCorrect: true },
      { id: 'real-book', label: 'Summarize long books', isCorrect: true },
      { id: 'real-art', label: 'Create custom art', isCorrect: true },
      { id: 'myth-mind', label: 'Read unspoken thoughts', isCorrect: false },
      { id: 'myth-teleport', label: 'Teleport objects', isCorrect: false },
      { id: 'myth-time', label: 'Time travel', isCorrect: false },
      { id: 'myth-feel', label: 'Feel real emotions', isCorrect: false },
    ],
  },
  // 16. CAPTCHA: Gemini Size Tiers Smallest to Largest (Batch 1 #7)
  {
    id: 22,
    type: 'captcha-sequence',
    sequenceTitle: 'Model Scale CAPTCHA',
    question: "Order Google's Gemini sizes from smallest to largest",
    instruction: 'Arrange the tiers from lightest (for phones) to largest.',
    options: [],
    correctIndex: 0,
    hint: 'Nano fits right on a phone, Flash is quick, Pro is balanced, and Ultra handles the biggest tasks.',
    explanation:
      'Gemini scales across four tiers from smallest to largest: Nano (on-device), Flash (fast and lightweight), Pro (balanced all-rounder), and Ultra (heavy tasks).',
    sequenceSteps: [
      { id: 'gem-nano', label: 'Gemini Nano', subtitle: 'On-device & tiny', orderIndex: 0 },
      { id: 'gem-flash', label: 'Gemini Flash', subtitle: 'Fast & lightweight', orderIndex: 1 },
      { id: 'gem-pro', label: 'Gemini Pro', subtitle: 'Balanced all-rounder', orderIndex: 2 },
      { id: 'gem-ultra', label: 'Gemini Ultra', subtitle: 'Largest & heaviest', orderIndex: 3 },
    ],
  },
  // 17. CAPTCHA: Branches of AI (Batch 2 #6)
  {
    id: 23,
    type: 'captcha-pairs',
    question: 'Match each branch of AI to what it understands',
    instruction: 'Tap an AI branch on the left, then tap what it works with on the right.',
    pairsLeftTitle: 'AI Branch',
    pairsRightTitle: 'Understands',
    options: [],
    correctIndex: 0,
    hint: 'Vision is all about seeing pictures and video, while Speech listens to spoken voices.',
    explanation:
      'Computer Vision understands photos and video, NLP handles written text, Speech Recognition understands spoken voice, and Robotics controls physical movement.',
    leftPairs: [
      { id: 'br-vision', label: 'Computer Vision', matchId: 'und-photos' },
      { id: 'br-nlp', label: 'Language AI (NLP)', matchId: 'und-text' },
      { id: 'br-speech', label: 'Speech Recognition', matchId: 'und-voice' },
      { id: 'br-robotics', label: 'Robotics', matchId: 'und-motion' },
    ],
    rightPairs: [
      { id: 'und-motion', label: 'Movement & Sensors' },
      { id: 'und-voice', label: 'Spoken Voice & Audio' },
      { id: 'und-photos', label: 'Photos & Video' },
      { id: 'und-text', label: 'Written Text & Meaning' },
    ],
  },
  // 18. CAPTCHA: Responsible AI Habits (Batch 2 #8)
  {
    id: 24,
    type: 'captcha-grid',
    gridTheme: 'dark-neon',
    question: 'Which habits show responsible and honest AI use?',
    instruction: 'Select all safe, smart, and honest AI practices.',
    options: [],
    correctIndex: 0,
    hint: 'Good AI habits mean fact-checking answers, protecting privacy, asking AI to explain ideas, and crediting AI when you use it.',
    explanation:
      'Responsible AI use means double-checking facts, protecting private info, checking for bias, crediting AI when you use it, and asking AI to explain ideas instead of copying blindly.',
    gridTiles: [
      { id: 'resp-fact', label: 'Fact-check AI answers', isCorrect: true },
      { id: 'resp-privacy', label: 'Keep private data safe', isCorrect: true },
      { id: 'resp-learn', label: 'Ask AI to explain ideas', isCorrect: true },
      { id: 'resp-bias', label: 'Check for unfair bias', isCorrect: true },
      { id: 'resp-credit', label: 'Credit AI when you use it', isCorrect: true },
      { id: 'bad-copy', label: 'Copy blindly without reading', isCorrect: false },
      { id: 'bad-photo', label: "Share friend's private photo", isCorrect: false },
      { id: 'bad-trust', label: 'Believe every claim 100%', isCorrect: false },
      { id: 'bad-pass', label: 'Type passwords into chats', isCorrect: false },
    ],
  },
  // 19. CAPTCHA: Match Core AI Terms to Their Meaning
  {
    id: 25,
    type: 'captcha-pairs',
    question: 'Match each AI term to what it means in simple words',
    instruction: 'Tap an AI term on the left, then tap its meaning on the right.',
    pairsLeftTitle: 'AI Term',
    pairsRightTitle: 'Meaning',
    options: [],
    correctIndex: 0,
    hint: 'Think of Training Data like study textbooks, and Hallucination as guessing confidently!',
    explanation:
      'Hallucination is when AI invents a wrong answer, a Token is a word chunk, Training Data are study examples, and an Algorithm is step-by-step rules.',
    leftPairs: [
      { id: 'term-hallu', label: 'Hallucination', matchId: 'mean-hallu' },
      { id: 'term-token', label: 'Token', matchId: 'mean-token' },
      { id: 'term-data', label: 'Training Data', matchId: 'mean-data' },
      { id: 'term-algo', label: 'Algorithm', matchId: 'mean-algo' },
    ],
    rightPairs: [
      { id: 'mean-algo', label: 'Step-by-step rules to solve a task' },
      { id: 'mean-hallu', label: 'AI inventing a confident wrong answer' },
      { id: 'mean-data', label: 'Example files AI studies to learn' },
      { id: 'mean-token', label: 'A small word chunk AI reads' },
    ],
  },
  // 20. Multiple Choice: Machine Learning Meaning
  {
    id: 26,
    type: 'text',
    question: 'What is "Machine Learning" in Artificial Intelligence?',
    options: [
      { text: 'A. Teaching robots how to repair factory machines' },
      { text: 'B. Computers learning patterns from examples instead of fixed rules' },
      { text: 'C. Connecting multiple computers with cables' },
      { text: "D. Upgrading a computer's memory chip" },
    ],
    correctIndex: 1,
    hint: 'Think about how a child learns to recognize a dog after seeing lots of dog photos!',
    explanation:
      'Machine Learning lets computers study examples and spot patterns on their own instead of following hand-written rules for every case.',
  },
  // 21. BONUS QUESTION: Match Modern AI Terms
  {
    id: 27,
    type: 'captcha-pairs',
    isBonus: true,
    question: 'Bonus Challenge: Match each modern AI term to its meaning',
    instruction: 'Tap a modern AI term on the left, then tap its matching meaning on the right.',
    pairsLeftTitle: 'Modern AI Term',
    pairsRightTitle: 'Meaning',
    options: [],
    correctIndex: 0,
    hint: '"Neural" relates to brain cells, and "Deepfake" combines deep learning with fake media.',
    explanation:
      'Neural Networks mimic brain connections, Deepfakes are AI-generated fake media, AI Agents plan and act across steps, and Bias comes from skewed data.',
    leftPairs: [
      { id: 'mod-neural', label: 'Neural Network', matchId: 'mmean-neural' },
      { id: 'mod-deepfake', label: 'Deepfake', matchId: 'mmean-deepfake' },
      { id: 'mod-agent', label: 'AI Agent', matchId: 'mmean-agent' },
      { id: 'mod-bias', label: 'Bias', matchId: 'mmean-bias' },
    ],
    rightPairs: [
      { id: 'mmean-bias', label: 'Unfair results from skewed data' },
      { id: 'mmean-agent', label: 'AI that plans steps and uses tools' },
      { id: 'mmean-neural', label: 'Brain-inspired layers spotting patterns' },
      { id: 'mmean-deepfake', label: 'Fake photo, voice, or video made by AI' },
    ],
  },
];
