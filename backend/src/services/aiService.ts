import { MCQQuestion, MCQOption, CodeExplainResponse } from '../../../shared/types';
import { v4 as uuidv4 } from 'uuid';

/**
 * AI Service - Mock Implementation
 *
 * This service provides mock AI functionality for:
 * - MCQ generation
 * - Chat responses
 * - Code explanation
 * - Image analysis
 *
 * In production, replace these mocks with real AI API calls to Claude/OpenAI/Gemini
 */

const SUBJECTS = ['Computer Science', 'Mathematics', 'Physics', 'Biology', 'Chemistry', 'History', 'Literature'];

const DIFFICULTY_ADJECTIVES = {
  easy: ['basic', 'simple', 'fundamental', 'introductory'],
  medium: ['intermediate', 'moderate', 'standard', 'typical'],
  hard: ['advanced', 'complex', 'challenging', 'expert-level'],
};

/**
 * Generate realistic MCQ questions based on content
 */
export async function generateMCQs(
  content: string,
  count: number,
  difficulty: string,
  subject: string
): Promise<MCQQuestion[]> {
  const questions: MCQQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const questionId = uuidv4();

    // Extract keywords from content for more realistic questions
    const words = content.split(/\s+/).filter(w => w.length > 4).slice(0, 10);
    const keyword = words[Math.floor(Math.random() * words.length)] || 'concept';

    const diffAdj = DIFFICULTY_ADJECTIVES[difficulty as keyof typeof DIFFICULTY_ADJECTIVES] || DIFFICULTY_ADJECTIVES.medium;
    const adj = diffAdj[Math.floor(Math.random() * diffAdj.length)];

    // Generate question stem
    const questionStems = [
      `What is the ${adj} understanding of ${keyword} in the context of ${subject}?`,
      `Which of the following best describes ${keyword} as discussed in the material?`,
      `In ${subject}, how does ${keyword} relate to the broader ${adj} concepts?`,
      `Consider the ${adj} application of ${keyword}. Which statement is most accurate?`,
      `Based on the study material, what is the significance of ${keyword}?`,
    ];

    const prompt = questionStems[Math.floor(Math.random() * questionStems.length)];

    // Generate options
    const options: MCQOption[] = [
      {
        id: uuidv4(),
        text: `${keyword} represents a fundamental principle that applies across multiple domains in ${subject}.`,
        isCorrect: true,
      },
      {
        id: uuidv4(),
        text: `${keyword} is an obsolete concept that has been replaced by modern approaches.`,
        isCorrect: false,
      },
      {
        id: uuidv4(),
        text: `The role of ${keyword} is limited to very specific edge cases and rarely applies generally.`,
        isCorrect: false,
      },
      {
        id: uuidv4(),
        text: `${keyword} contradicts the established theories and should be disregarded.`,
        isCorrect: false,
      },
    ];

    // Shuffle options
    for (let j = options.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [options[j], options[k]] = [options[k], options[j]];
    }

    const explanation = `The correct answer highlights that ${keyword} is a fundamental principle in ${subject}. ` +
      `This concept appears throughout the study material and is essential for ${adj}-level understanding. ` +
      `The other options present common misconceptions or overly narrow interpretations. ` +
      `To master this topic, review how ${keyword} connects to related concepts in your notes.`;

    questions.push({
      id: questionId,
      prompt,
      options,
      explanation,
      subject,
      difficulty: difficulty as any,
    });
  }

  return questions;
}

/**
 * Generate chat response
 */
export async function generateChatResponse(
  userMessage: string,
  hasImage: boolean = false
): Promise<string> {
  // Mock AI response with realistic, educational content
  const responses = [
    `Great question! Let me break this down for you. ${userMessage.includes('?') ? 'The key point to understand is' : 'Based on what you\'re asking'} that this concept builds on fundamental principles. ` +
    `Here's a step-by-step approach:\n\n` +
    `1. First, identify the core components of the problem\n` +
    `2. Next, consider how they interact with each other\n` +
    `3. Finally, apply the relevant theory or formula\n\n` +
    `Would you like me to elaborate on any specific part?`,

    `I can help with that! This is actually a common question among students. The best way to think about this is through an analogy: ` +
    `imagine you're building a house. You need a strong foundation before you can add walls and a roof. ` +
    `Similarly, in this concept, you need to understand the basics before moving to advanced applications.\n\n` +
    `Let me know if you'd like a concrete example!`,

    `Excellent thinking! You're on the right track. Let's explore this together. ` +
    `${hasImage ? 'Looking at the image you shared, I can see ' : 'The important thing to remember is '} that ` +
    `concepts are interconnected. To truly master this:\n\n` +
    `• Practice with varied examples\n` +
    `• Understand the "why" behind each step\n` +
    `• Connect it to real-world applications\n\n` +
    `What aspect would you like to dive deeper into?`,
  ];

  const response = responses[Math.floor(Math.random() * responses.length)];

  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  return response;
}

/**
 * Explain code with mock AI
 */
export async function explainCode(code: string, language: string): Promise<CodeExplainResponse> {
  // Extract key elements from code
  const lines = code.split('\n').length;
  const hasLoops = /for|while|forEach/i.test(code);
  const hasFunctions = /function|def|=>|func/i.test(code);
  const hasConditionals = /if|else|switch|case/i.test(code);

  const explanation = `This ${language} code snippet consists of ${lines} lines and demonstrates several key programming concepts. ` +
    `${hasFunctions ? 'It defines functions that encapsulate specific logic. ' : ''}` +
    `${hasLoops ? 'It uses loops for iterative operations. ' : ''}` +
    `${hasConditionals ? 'It includes conditional statements for decision-making. ' : ''}` +
    `The code follows ${language} syntax conventions and appears to be well-structured. ` +
    `Understanding this pattern is essential for writing effective ${language} programs.`;

  const stepByStep = [
    'The code begins by setting up necessary variables and initializing the program state.',
    `${hasFunctions ? 'Functions are defined to break down the problem into manageable pieces.' : 'The main logic is executed sequentially.'}`,
    `${hasConditionals ? 'Conditional logic determines which code paths to execute based on runtime conditions.' : 'Operations are performed directly without branching.'}`,
    `${hasLoops ? 'Loops iterate over data structures or repeat operations until a condition is met.' : 'Each operation runs exactly once.'}`,
    'The code completes execution and returns or produces the expected output.',
  ];

  const improvements = [
    'Consider adding more descriptive variable names for better code readability.',
    'Adding comments to explain complex logic would help future maintainers.',
    `Ensure proper error handling for edge cases in ${language}.`,
    'Consider extracting repeated logic into reusable helper functions.',
    'Performance could potentially be improved by optimizing loop conditions or using built-in methods.',
  ];

  return {
    explanation,
    stepByStep,
    improvements,
  };
}

/**
 * Analyze image and return description (mock OCR/vision)
 */
export async function analyzeImage(imageUrl: string): Promise<string> {
  // Mock image analysis
  const descriptions = [
    'This image appears to show a mathematical diagram with labeled components. I can see geometric shapes, ' +
    'numerical values, and what looks like a coordinate system. The diagram illustrates relationships between variables ' +
    'and could be related to algebra, geometry, or calculus concepts.',

    'The uploaded image contains text content, possibly from a textbook or lecture slide. ' +
    'I can identify several key terms and formulas. This appears to be related to scientific or technical material. ' +
    'The layout suggests this is educational content with structured information presentation.',

    'This image shows a graph or chart with data points and trend lines. ' +
    'The visualization helps illustrate relationships between variables over time or across categories. ' +
    'This type of chart is commonly used in data analysis, statistics, and research presentations.',
  ];

  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 1000));

  return descriptions[Math.floor(Math.random() * descriptions.length)];
}

/**
 * Generate study summary
 */
export async function generateSummary(text: string, maxLength: number = 200): Promise<string> {
  // Simple mock summarization
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);

  if (sentences.length <= 3) {
    return text.trim();
  }

  // Take first, middle, and last sentences as a mock summary
  const summary = [
    sentences[0].trim(),
    sentences[Math.floor(sentences.length / 2)].trim(),
    sentences[sentences.length - 1].trim(),
  ].join('. ') + '.';

  if (summary.length > maxLength) {
    return summary.substring(0, maxLength - 3) + '...';
  }

  return summary;
}
