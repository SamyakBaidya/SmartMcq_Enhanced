import { useState } from 'react';
import {
  HelpCircle,
  ChevronDown,
  ChevronUp,
  BookOpen,
  MessageSquare,
  FileText,
  Award,
  Search,
} from 'lucide-react';
import { clsx } from 'clsx';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const faqs: FAQItem[] = [
  {
    category: 'Getting Started',
    question: 'How do I create my first quiz?',
    answer: 'To create your first quiz, navigate to Study Materials and add some content. Then go to Quiz Generator, select your material, choose the difficulty level and number of questions, and click Generate Quiz. The AI will create personalized questions based on your content.',
  },
  {
    category: 'Getting Started',
    question: 'How does the XP and leveling system work?',
    answer: 'You earn XP (experience points) by completing quizzes, finishing lessons, and achieving high scores. Every 1000 XP, you level up! Higher scores on quizzes earn more XP. Your level and XP are displayed in the top bar.',
  },
  {
    category: 'Study Materials',
    question: 'What file formats can I upload?',
    answer: 'You can upload .txt files, .pdf files, and image files (.jpg, .png) which will be processed using OCR (Optical Character Recognition) to extract text. The maximum file size is 10MB.',
  },
  {
    category: 'Study Materials',
    question: 'Can I edit my study materials after uploading?',
    answer: 'Currently, you cannot edit materials after creation. However, you can delete them and create new ones with updated content.',
  },
  {
    category: 'Quizzes',
    question: 'What are Bloom\'s Taxonomy difficulty levels?',
    answer: 'Bloom\'s Taxonomy levels help assess different cognitive skills: Remember (recall facts), Understand (explain ideas), Apply (use knowledge in new situations), Analyze (break down information), Evaluate (make judgments), and Create (produce new work). Our quizzes focus on Remember, Apply, and Analyze levels.',
  },
  {
    category: 'Quizzes',
    question: 'Can I retake a quiz?',
    answer: 'Yes! You can generate new quizzes from the same material as many times as you want. Each time, the AI will create different questions to help reinforce your learning.',
  },
  {
    category: 'Quizzes',
    question: 'How are quiz scores calculated?',
    answer: 'Your score is the percentage of correct answers. For example, if you answer 8 out of 10 questions correctly, your score is 80%. This score is then used to calculate your XP earnings.',
  },
  {
    category: 'Analytics',
    question: 'How can I track my progress?',
    answer: 'Visit the Analytics page to see detailed charts of your performance, including average scores by subject, XP growth over time, and trends in your recent quiz results. You can filter by subject and time period.',
  },
  {
    category: 'Analytics',
    question: 'What does "strongest subject" mean?',
    answer: 'Your strongest subject is the one where you have the highest average quiz score. This helps you identify which topics you\'ve mastered.',
  },
  {
    category: 'Graph Lab',
    question: 'What is Graph Lab used for?',
    answer: 'Graph Lab lets you create multi-series line graphs and ask questions about the data. The AI can analyze trends, make predictions, and explain patterns in your graphs. You can also export graphs as images.',
  },
  {
    category: 'Learn Hub',
    question: 'How do courses work?',
    answer: 'Courses are collections of lessons on specific topics. Complete lessons in order to build your knowledge. Each completed lesson earns you XP and contributes to your overall course progress.',
  },
  {
    category: 'AI Features',
    question: 'How does the AI Chat work?',
    answer: 'The AI Chat is your personal tutor. You can ask questions about any topic, upload images for analysis, and get explanations. The AI remembers your conversation history to provide contextual help.',
  },
  {
    category: 'AI Features',
    question: 'What programming languages does Code Explainer support?',
    answer: 'Code Explainer supports 15+ languages including JavaScript, Python, Java, C++, TypeScript, Go, Rust, and more. It provides explanations, step-by-step breakdowns, and improvement suggestions.',
  },
  {
    category: 'Account',
    question: 'How do I maintain my streak?',
    answer: 'Your streak increases by 1 each day you take at least one quiz or complete a lesson. Visit the app daily to maintain your streak and unlock special achievements!',
  },
  {
    category: 'Account',
    question: 'Can I change my email address?',
    answer: 'Yes, you can update your email address and other profile information from the Profile page. Click on your avatar in the top right corner to access your profile.',
  },
];

export default function HelpCenterPage() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(faqs.map((faq) => faq.category)))];

  const filteredFAQs = faqs.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleFAQ = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-lg p-8 text-white">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <HelpCircle className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-2">Help Center</h1>
            <p className="text-primary-100 text-lg">
              Find answers to common questions and learn how to use SmartMCQ
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-10"
            placeholder="Search for help..."
          />
        </div>
      </div>

      {/* Categories */}
      <div className="card">
        <div className="flex items-center gap-2 flex-wrap">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={clsx(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                selectedCategory === category
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Getting Started Guide</h3>
              <p className="text-sm text-gray-600">Learn the basics</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Contact Support</h3>
              <p className="text-sm text-gray-600">Get personalized help</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
              <FileText className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Documentation</h3>
              <p className="text-sm text-gray-600">Detailed guides</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Award className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Feature Tutorials</h3>
              <p className="text-sm text-gray-600">Video guides</p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQs */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>

        {filteredFAQs.length === 0 ? (
          <div className="text-center py-8">
            <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No questions found. Try a different search term.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredFAQs.map((faq, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg overflow-hidden"
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors text-left"
                >
                  <div className="flex-1">
                    <span className="badge-secondary text-xs mb-2">{faq.category}</span>
                    <h3 className="font-medium text-gray-900">{faq.question}</h3>
                  </div>
                  {expandedIndex === index ? (
                    <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0 ml-4" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0 ml-4" />
                  )}
                </button>

                {expandedIndex === index && (
                  <div className="px-4 pb-4 text-gray-700 leading-relaxed border-t border-gray-100 pt-4">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contact Support */}
      <div className="card bg-gradient-to-r from-primary-50 to-secondary-50 border-primary-200">
        <div className="text-center">
          <MessageSquare className="w-12 h-12 text-primary-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Still need help?
          </h3>
          <p className="text-gray-600 mb-4">
            Can't find what you're looking for? Our support team is here to help!
          </p>
          <button className="btn-primary inline-block">
            Contact Support
          </button>
        </div>
      </div>
    </div>
  );
}
