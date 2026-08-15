const express = require('express');
const router = express.Router();
const Groq = require('groq-sdk');
const multer = require('multer');
const pdfParse = require('pdf-parse');

const upload = multer({ storage: multer.memoryStorage() });
// Initialize Groq AI Client if API key is provided
let groqClient = null;
const apiKey = process.env.GROQ_API_KEY;
if (apiKey && apiKey !== 'your_groq_api_key_here' && apiKey.trim() !== '') {
  try {
    groqClient = new Groq({ apiKey });
    console.log('Groq AI Client initialized successfully');
  } catch (err) {
    console.warn('Failed to initialize Groq AI client:', err.message);
  }
}

async function callGroq(userPrompt, systemInstruction = '') {
  if (!groqClient) return null;
  try {
    const completion = await groqClient.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: systemInstruction || 'You are an intelligent educational AI assistant tutor. Provide clear, well-structured markdown responses.'
        },
        {
          role: 'user',
          content: userPrompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1024,
    });
    return completion.choices[0]?.message?.content || null;
  } catch (error) {
    console.warn('Groq API call warning/error:', error.message);
    return null;
  }
}

// ============================================================
// MOCK DATA — used when GROQ_API_KEY is not set or fails
// ============================================================


const EDUCATIONAL_VIDEOS = {
  'react': [
    { id: 'v1', title: 'React Hooks Crash Course', youtubeId: 'TNhaISOUy6Q', duration: '25:14', channel: 'Traversy Media' },
    { id: 'v2', title: 'Understanding useState & useEffect', youtubeId: 'O6P86uwfdR0', duration: '45:30', channel: 'Web Dev Simplified' },
    { id: 'v3', title: 'React 18 New Features Explained', youtubeId: 'bMknfKXIFA8', duration: '12:04', channel: 'Fireship' },
  ],
  'javascript': [
    { id: 'v4', title: 'JavaScript Promises In 10 Minutes', youtubeId: 'DHvZLI7Db8E', duration: '11:31', channel: 'Web Dev Simplified' },
    { id: 'v5', title: 'Async Await in JavaScript', youtubeId: 'V_Kr9OSfDeU', duration: '24:30', channel: 'Traversy Media' },
    { id: 'v6', title: 'JS Array Methods You Should Know', youtubeId: 'R8rmfD9Y5-c', duration: '18:22', channel: 'Web Dev Simplified' },
  ],
  'python': [
    { id: 'v7', title: 'Python for Beginners - Full Course', youtubeId: 'rfscVS0vtbw', duration: '4:26:52', channel: 'freeCodeCamp' },
    { id: 'v8', title: 'Python OOP Tutorial', youtubeId: 'ZDa-Z5JzLYM', duration: '1:15:45', channel: 'Corey Schafer' },
  ],
  'machine learning': [
    { id: 'v9', title: 'Machine Learning in 100 Seconds', youtubeId: 'PeMlggyqz0Y', duration: '2:25', channel: 'Fireship' },
    { id: 'v10', title: 'Neural Networks Explained', youtubeId: 'aircAruvnKk', duration: '13:33', channel: '3Blue1Brown' },
    { id: 'v11', title: 'Gradient Descent Explained', youtubeId: 'IHZwWFHWa-w', duration: '20:18', channel: '3Blue1Brown' },
  ],
  'nextjs': [
    { id: 'v12', title: 'Next.js in 100 Seconds', youtubeId: 'Sklc_fQBmcs', duration: '2:44', channel: 'Fireship' },
    { id: 'v13', title: 'Next.js App Router Full Course', youtubeId: 'wm5gMKuwSYk', duration: '3:44:00', channel: 'JavaScript Mastery' },
  ],
  'state management': [
    { id: 'v14', title: 'React State Management – Intermediate', youtubeId: 'zpUMRsAO6-Y', duration: '1:31:59', channel: 'freeCodeCamp' },
    { id: 'v15', title: 'Redux vs Context API', youtubeId: '5LrDIWkK_Bc', duration: '22:10', channel: 'Dev Ed' },
  ],
  'default': [
    { id: 'v16', title: 'How to Learn to Code - 8 Hard Truths', youtubeId: 'NtfbWkxJTHw', duration: '11:09', channel: 'Fireship' },
    { id: 'v17', title: 'Top 5 Programming Languages in 2024', youtubeId: 'pEfrdAtAmqk', duration: '10:42', channel: 'Fireship' },
  ]
};

function getMockQuiz(topic) {
  const quizzes = {
    'react': {
      id: 1001,
      topic: 'React Hooks & Patterns',
      difficulty: 'intermediate',
      questions: [
        {
          id: 'q1', question: 'What is the primary purpose of useEffect in React?',
          options: ['To manage component state', 'To perform side effects in function components', 'To create new components', 'To handle routing'],
          correctAnswer: 1, explanation: 'useEffect is designed for side effects like data fetching, subscriptions, or DOM manipulation in function components.', topic: 'react'
        },
        {
          id: 'q2', question: 'Which hook would you use to memoize a computed value?',
          options: ['useState', 'useEffect', 'useMemo', 'useCallback'],
          correctAnswer: 2, explanation: 'useMemo memoizes a computed value, recalculating only when its dependencies change.', topic: 'react'
        },
        {
          id: 'q3', question: 'What does useCallback return?',
          options: ['A memoized value', 'A memoized callback function', 'A ref object', 'A state updater'],
          correctAnswer: 1, explanation: 'useCallback returns a memoized version of the callback function that only changes if one of its dependencies changes.', topic: 'react'
        },
        {
          id: 'q4', question: 'In React 18, what is Concurrent Mode primarily designed for?',
          options: ['Faster server-side rendering', 'Interruptible rendering for better UX', 'Built-in state management', 'Automatic code splitting'],
          correctAnswer: 1, explanation: 'Concurrent Mode allows React to interrupt rendering to handle more urgent updates, keeping the UI responsive.', topic: 'react'
        },
        {
          id: 'q5', question: 'What is the correct way to update state based on the previous state?',
          options: ['setState(count + 1)', 'setState(prev => prev + 1)', 'setState({count: count + 1})', 'this.state.count++'],
          correctAnswer: 1, explanation: 'Using the functional form setState(prev => prev + 1) ensures you always work with the latest state value, avoiding stale closures.', topic: 'react'
        },
      ],
    },
    'default': {
      id: 1002,
      topic: topic || 'General Programming',
      difficulty: 'intermediate',
      questions: [
        {
          id: 'q1', question: `What is a closure in programming?`,
          options: ['A function that has been completed', 'A function that retains access to its outer scope variables', 'A way to close a program', 'A type of loop'],
          correctAnswer: 1, explanation: 'A closure is a function that captures and retains access to variables from its enclosing scope, even after that scope has exited.', topic: 'javascript'
        },
        {
          id: 'q2', question: 'What is the time complexity of binary search?',
          options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'],
          correctAnswer: 2, explanation: 'Binary search halves the search space with each step, giving it O(log n) time complexity.', topic: 'algorithms'
        },
        {
          id: 'q3', question: 'What does API stand for?',
          options: ['Application Programming Interface', 'Advanced Program Integration', 'Application Process Interface', 'Automated Programming Interface'],
          correctAnswer: 0, explanation: 'API stands for Application Programming Interface — it defines how software components should interact.', topic: 'general'
        },
        {
          id: 'q4', question: 'Which data structure uses LIFO (Last In, First Out)?',
          options: ['Queue', 'Stack', 'Linked List', 'Tree'],
          correctAnswer: 1, explanation: 'A Stack uses LIFO ordering — the last element added is the first one removed.', topic: 'data structures'
        },
        {
          id: 'q5', question: 'What is the purpose of version control systems like Git?',
          options: ['To speed up code execution', 'To track changes and collaborate on code', 'To compile code faster', 'To deploy applications'],
          correctAnswer: 1, explanation: 'Version control systems track changes to code over time, enabling collaboration, history tracking, and branching.', topic: 'general'
        },
      ],
    }
  };

  const key = topic?.toLowerCase() || 'default';
  return quizzes[key] || quizzes['default'];
}

// ============================================================
// ROUTES
// ============================================================

// POST /api/ai/quiz — Generate a quiz for a topic, optionally using an uploaded PDF
router.post('/quiz', upload.single('pdfFile'), async (req, res) => {
  const { topic, difficulty = 'intermediate', numQuestions = 5 } = req.body;

  if (!topic) {
    return res.status(400).json({ error: 'Topic is required' });
  }

  let pdfText = '';
  if (req.file && req.file.mimetype === 'application/pdf') {
    try {
      const pdfData = await pdfParse(req.file.buffer);
      pdfText = pdfData.text;
    } catch (e) {
      console.warn('Failed to parse PDF:', e.message);
    }
  }

  // Attempt Gemini dynamic quiz generation
  const pdfContext = pdfText ? `\n\nBASED ON THIS PREVIOUS YEAR QUESTION PAPER / DOCUMENT TEXT:\n"""\n${pdfText.substring(0, 8000)}\n"""\n` : '';
  const prompt = `Generate a JSON object containing a multiple-choice practice quiz about "${topic}" at ${difficulty} difficulty with ${numQuestions} questions.${pdfContext}
Output ONLY valid raw JSON with this exact structure:
{
  "id": ${Date.now()},
  "topic": "${topic}",
  "difficulty": "${difficulty}",
  "questions": [
    {
      "id": "q1",
      "question": "Question text here",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Detailed explanation here",
      "topic": "${topic.toLowerCase()}"
    }
  ]
}`;

  const geminiText = await callGroq(prompt, 'You are an educational quiz generator. Respond ONLY with valid JSON, no markdown codeblocks or surrounding text.');
  
  if (geminiText) {
    try {
      const cleanJson = geminiText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsedQuiz = JSON.parse(cleanJson);
      if (parsedQuiz && parsedQuiz.questions) {
        return res.json({ quiz: parsedQuiz });
      }
    } catch (e) {
      console.warn('Could not parse Gemini JSON response, falling back to mock:', e.message);
    }
  }

  // Fallback to mock quiz
  const quiz = getMockQuiz(topic);
  quiz.topic = topic.charAt(0).toUpperCase() + topic.slice(1);
  res.json({ quiz });
});

// POST /api/ai/quiz/submit — Submit quiz answers and get results + remediation
router.post('/quiz/submit', async (req, res) => {
  const { quizId, answers, questions } = req.body;

  if (!answers || !questions) {
    return res.status(400).json({ error: 'Answers and questions are required' });
  }

  let score = 0;
  const wrongAnswers = [];
  const results = questions.map((q, idx) => {
    const userAnswer = answers[idx];
    const isCorrect = userAnswer === q.correctAnswer;
    if (isCorrect) score++;
    else {
      wrongAnswers.push({
        question: q.question,
        userAnswer: q.options[userAnswer] || 'Not answered',
        correctAnswer: q.options[q.correctAnswer],
        explanation: q.explanation,
        topic: q.topic || 'general',
        questionIndex: idx,
      });
    }
    return {
      questionIndex: idx,
      isCorrect,
      userAnswer,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
    };
  });

  const remediationVideos = {};
  wrongAnswers.forEach(wa => {
    const topicKey = wa.topic.toLowerCase();
    const videos = EDUCATIONAL_VIDEOS[topicKey] || EDUCATIONAL_VIDEOS['default'];
    remediationVideos[wa.topic] = videos.slice(0, 2);
  });

  const percentage = Math.round((score / questions.length) * 100);

  // Save attempt to DB
  const { db, schema, isConnected } = require('../db');
  if (isConnected() && db) {
    try {
      await db.insert(schema.quizAttempts).values({
        userId: req.user?.id || 1,
        topic: questions[0]?.topic || 'General Programming',
        score,
        totalQuestions: questions.length,
        percentage,
        wrongAnswers,
        remediationVideos,
      });
    } catch (e) {
      console.warn('Quiz attempt DB insert notice:', e.message);
    }
  }

  res.json({
    score,
    totalQuestions: questions.length,
    percentage,
    results,
    wrongAnswers,
    remediationVideos,
    message: score === questions.length
      ? 'Perfect score! 🎉'
      : `You got ${score}/${questions.length} correct. Review the videos below to strengthen your weak areas.`,
  });
});

// POST /api/ai/explain — Explain why an answer is correct/incorrect
router.post('/explain', async (req, res) => {
  const { question, userAnswer, correctAnswer } = req.body;

  const prompt = `Explain why the correct answer to the question "${question}" is "${correctAnswer}". The student answered "${userAnswer}". Provide a helpful 2-paragraph educational breakdown with key takeaways.`;
  const geminiReply = await callGroq(prompt);

  if (geminiReply) {
    return res.json({ explanation: geminiReply });
  }

  res.json({
    explanation: `Great question! The correct answer is "${correctAnswer}". ${
      userAnswer === correctAnswer
        ? 'You got it right!'
        : `You selected "${userAnswer}", which is incorrect. `
    }Understanding this concept is crucial for building robust applications. The key insight is that ${correctAnswer.toLowerCase()} provides specific functionality that the other options don't cover in this context. Consider revisiting the topic through the recommended videos for a deeper understanding.`,
  });
});

// POST /api/ai/tutor — Chat with AI tutor
router.post('/tutor', async (req, res) => {
  const { message, context, history } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  const prompt = `Student query: "${message}"\n${context ? `Context: ${context}` : ''}\nProvide a clear, engaging, formatted markdown response explaining the concepts with code snippets where helpful.`;
  const geminiReply = await callGroq(prompt, 'You are Brinexa AI Tutor, a top-tier computer science & software engineering instructor.');

  if (geminiReply) {
    return res.json({
      reply: geminiReply,
      timestamp: new Date().toISOString(),
    });
  }

  // Fallback smart mock
  let response;
  const msg = message.toLowerCase();

  if (msg.includes('useeffect') || msg.includes('side effect')) {
    response = `**useEffect** is React's hook for handling side effects in function components. Think of it as a combination of \`componentDidMount\`, \`componentDidUpdate\`, and \`componentWillUnmount\`.\n\n**Key concepts:**\n\n1. **No dependency array**: Runs after every render\n\`\`\`jsx\nuseEffect(() => { console.log('Runs every render'); });\n\`\`\`\n\n2. **Empty dependency array**: Runs once on mount\n\`\`\`jsx\nuseEffect(() => { fetchData(); }, []);\n\`\`\`\n\n3. **With dependencies**: Runs when dependencies change\n\`\`\`jsx\nuseEffect(() => { fetchUser(id); }, [id]);\n\`\`\`\n\n4. **Cleanup function**: Returned function runs on unmount\n\`\`\`jsx\nuseEffect(() => {\n  const sub = subscribe();\n  return () => sub.unsubscribe();\n}, []);\n\`\`\`\n\nWould you like me to explain any specific use case?`;
  } else if (msg.includes('state') || msg.includes('usestate')) {
    response = `**State Management in React** is one of the most important concepts to master.\n\n**useState** is the basic building block:\n\`\`\`jsx\nconst [count, setCount] = useState(0);\n\`\`\`\n\n**Important rules:**\n- State updates are **asynchronous** — don't rely on the value immediately after setting it\n- Use the **functional form** for updates based on previous state: \`setCount(prev => prev + 1)\`\n- Never mutate state directly — always create new objects/arrays\n\n**When to use what:**\n| Need | Solution |\n|------|----------|\n| Simple local state | useState |\n| Complex state logic | useReducer |\n| Shared across components | Context API |\n| Server data caching | React Query / SWR |\n\nWhat specific aspect of state management are you struggling with?`;
  } else if (msg.includes('closure') || msg.includes('scope')) {
    response = `**Closures** are one of the most powerful concepts in JavaScript.\n\nA closure is created when a function "remembers" variables from its outer scope, even after that scope has finished executing.\n\n\`\`\`javascript\nfunction createCounter() {\n  let count = 0;\n  return {\n    increment: () => ++count,\n    getCount: () => count\n  };\n}\n\nconst counter = createCounter();\ncounter.increment(); // 1\ncounter.increment(); // 2\ncounter.getCount(); // 2\n\`\`\`\n\nWould you like to learn more?`;
  } else if (context) {
    response = `I see you're asking about a topic from your study material: "${context}".\n\nLet me break this down into digestible concepts for your review. Focus on key principles, practical applications, and code examples.`;
  } else {
    response = `That's a great question! Let me explain.\n\n**"${message}"**\n\nThis is an important concept in software development. Here's a clear breakdown:\n\n1. **Definition**: Describes how modern applications handle data flow and component interaction.\n2. **Why it matters**: Writing cleaner, more maintainable code.\n3. **Best practice**: Follow single responsibility principle.\n\nWould you like a code example or practice quiz?`;
  }

  res.json({
    reply: response,
    timestamp: new Date().toISOString(),
  });
});

// POST /api/ai/pdf-chat — Chat specifically about document text
router.post('/pdf-chat', async (req, res) => {
  const { documentTitle, pageContent, question } = req.body;

  if (!question) {
    return res.status(400).json({ error: 'Question is required' });
  }

  const prompt = `Document Title: "${documentTitle || 'Study PDF'}"\nRelevant Page Content:\n"${pageContent || ''}"\n\nStudent Question: "${question}"\nAnswer the student's question based on the document content above concisely with formatted bullet points or explanation.`;
  const geminiReply = await callGroq(prompt, 'You are an AI study assistant analyzing a student PDF document.');

  if (geminiReply) {
    return res.json({ reply: geminiReply, timestamp: new Date().toISOString() });
  }

  res.json({
    reply: `**AI PDF Insight:**\n\nRegarding "${question}":\n\nBased on your document **${documentTitle || 'PDF'}**, the material highlights core architectural concepts, state boundaries, and practical patterns. Pay special attention to the formulas and definitions in this section.`,
    timestamp: new Date().toISOString()
  });
});

// POST /api/ai/summarize — Summarize PDF text page/chapter
router.post('/summarize', async (req, res) => {
  const { title, content } = req.body;

  if (!content) {
    return res.status(400).json({ error: 'Content is required for summarization' });
  }

  const prompt = `Title: "${title || 'PDF Section'}"\nContent:\n"${content}"\n\nSummarize this PDF page content in markdown. Provide:\n1. A 2-sentence summary\n2. 3 Key bullet point takeaways\n3. An exam revision tip`;
  const geminiReply = await callGroq(prompt);

  if (geminiReply) {
    return res.json({ summary: geminiReply });
  }

  res.json({
    summary: `### Summary: ${title || 'PDF Page'}\n\n${content.slice(0, 200)}...\n\n**Key Takeaways:**\n- Understand core principles and lifecycle dependencies.\n- Apply proper state isolation and memoization.\n- Test performance across boundary conditions.`
  });
});

// GET /api/ai/tutor/history — Get past doubt sessions
router.get('/tutor/history', (req, res) => {
  res.json({
    sessions: [
      {
        id: 1,
        topic: 'React Hooks',
        lastMessage: 'Can you explain useEffect cleanup?',
        messageCount: 6,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 2,
        topic: 'JavaScript Closures',
        lastMessage: 'Why do closures cause memory leaks?',
        messageCount: 4,
        createdAt: new Date(Date.now() - 172800000).toISOString(),
      },
      {
        id: 3,
        topic: 'Python Lists',
        lastMessage: 'Difference between list and tuple?',
        messageCount: 3,
        createdAt: new Date(Date.now() - 259200000).toISOString(),
      },
    ],
  });
});

// POST /api/ai/remediation-videos — Get videos for weak topics
router.post('/remediation-videos', (req, res) => {
  const { topics } = req.body;

  if (!topics || !Array.isArray(topics)) {
    return res.status(400).json({ error: 'Topics array is required' });
  }

  const videos = {};
  topics.forEach(topic => {
    const key = topic.toLowerCase();
    videos[topic] = EDUCATIONAL_VIDEOS[key] || EDUCATIONAL_VIDEOS['default'];
  });

  res.json({ videos });
});

module.exports = router;

