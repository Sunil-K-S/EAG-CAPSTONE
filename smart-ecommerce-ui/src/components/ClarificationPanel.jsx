import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { mockClarificationQuestions } from '../utils/mockData';

const ClarificationPanel = ({ onComplete }) => {
  const { currentQuestion, setCurrentQuestion, addAgentLog } = useApp();
  const [answers, setAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const handleAnswer = (questionId, answer) => {
    const newAnswers = { ...answers, [questionId]: answer };
    setAnswers(newAnswers);
    
    addAgentLog({
      agent: 'Preference Analyzer',
      message: `Recorded preference: ${answer}`,
      status: 'completed'
    });
  };

  const handleNext = () => {
    if (currentQuestionIndex < mockClarificationQuestions.length - 1) {
      const nextIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIndex);
      setCurrentQuestion(mockClarificationQuestions[nextIndex]);
      
      addAgentLog({
        agent: 'Clarification Agent',
        message: `Moving to question ${nextIndex + 1} of ${mockClarificationQuestions.length}`,
        status: 'processing'
      });
    } else {
      // All questions answered
      addAgentLog({
        agent: 'Preference Analyzer',
        message: 'All preferences collected, updating recommendations...',
        status: 'completed'
      });
      onComplete(answers);
    }
  };

  const handleSkip = () => {
    addAgentLog({
      agent: 'Clarification Agent',
      message: 'Question skipped, proceeding with current data',
      status: 'completed'
    });
    
    if (currentQuestionIndex < mockClarificationQuestions.length - 1) {
      const nextIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIndex);
      setCurrentQuestion(mockClarificationQuestions[nextIndex]);
    } else {
      onComplete(answers);
    }
  };

  const handleFinish = () => {
    addAgentLog({
      agent: 'Preference Analyzer',
      message: 'Preferences analysis complete, generating improved suggestions...',
      status: 'completed'
    });
    onComplete(answers);
  };

  const currentQ = mockClarificationQuestions[currentQuestionIndex];
  const hasAnswer = answers[currentQ?.id];
  const progress = ((currentQuestionIndex + 1) / mockClarificationQuestions.length) * 100;

  return (
    <div className="bg-white rounded-2xl shadow-soft p-6 border-l-4 border-blue-500">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          🤔 Help us understand your needs better
        </h3>
        <span className="text-sm text-gray-500">
          {currentQuestionIndex + 1} of {mockClarificationQuestions.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-gray-600 mb-1">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {currentQ && (
        <div className="space-y-4">
          <h4 className="text-md font-medium text-gray-800">
            {currentQ.question}
          </h4>

          {/* Different input types based on question type */}
          {currentQ.type === 'dropdown' && (
            <select
              value={answers[currentQ.id] || ''}
              onChange={(e) => handleAnswer(currentQ.id, e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select an option...</option>
              {currentQ.options.map((option, index) => (
                <option key={index} value={option}>
                  {option}
                </option>
              ))}
            </select>
          )}

          {currentQ.type === 'radio' && (
            <div className="space-y-2">
              {currentQ.options.map((option, index) => (
                <label key={index} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name={`question-${currentQ.id}`}
                    value={option}
                    checked={answers[currentQ.id] === option}
                    onChange={(e) => handleAnswer(currentQ.id, e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          )}

          {currentQ.type === 'text' && (
            <input
              type="text"
              value={answers[currentQ.id] || ''}
              onChange={(e) => handleAnswer(currentQ.id, e.target.value)}
              placeholder="Type your answer..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          )}

          {/* Action buttons */}
          <div className="flex justify-between pt-4">
            <button
              onClick={handleSkip}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors"
            >
              Skip this question
            </button>

            <div className="space-x-3">
              {currentQuestionIndex === mockClarificationQuestions.length - 1 ? (
                <button
                  onClick={handleFinish}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  ✓ Finish & Update Suggestions
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  disabled={!hasAnswer}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Next Question →
                </button>
              )}
            </div>
          </div>

          {/* Quick finish option */}
          {currentQuestionIndex > 0 && (
            <div className="pt-2 border-t border-gray-200">
              <button
                onClick={handleFinish}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                I have enough preferences set, update suggestions now
              </button>
            </div>
          )}
        </div>
      )}

      {/* Summary of answers so far */}
      {Object.keys(answers).length > 0 && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h5 className="text-sm font-medium text-blue-900 mb-2">
            Your preferences so far:
          </h5>
          <div className="space-y-1">
            {Object.entries(answers).map(([questionId, answer]) => {
              const question = mockClarificationQuestions.find(q => q.id === parseInt(questionId));
              return (
                <div key={questionId} className="text-xs text-blue-800">
                  <span className="font-medium">{question?.question}:</span> {answer}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClarificationPanel;

