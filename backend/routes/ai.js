// backend/routes/ai.js
const express = require('express');
const router = express.Router();

// Mock AI responses - works without any API!
const mockAIResponses = {
  whatDoesItDo: [
    "This code defines a function that logs a message to the console. It's a simple function that can be called to output text.",
    "This is a basic JavaScript function. When called, it will execute the console.log statement inside it.",
    "This function serves as a simple logging utility. You can call it to print messages to the browser console."
  ],
  bugFix: [
    "I found a potential issue: Make sure this function is being called somewhere in your code. Also, consider adding error handling.",
    "The code looks fine structurally. You might want to add some parameters to make it more flexible.",
    "Consider adding JSDoc comments to document what this function does. This helps other developers understand your code."
  ],
  improvement: [
    "You could improve this by:\n1. Adding parameters to make it more reusable\n2. Adding error handling\n3. Using template literals for better string formatting",
    "Here are some suggestions:\n• Add type checking for parameters\n• Consider using async/await if you need asynchronous operations\n• Add unit tests to ensure reliability",
    "Consider refactoring to use modern ES6+ syntax. You could also add JSDoc comments and make it more modular."
  ],
  explain: [
    "This code creates a reusable function. Functions are blocks of code designed to perform specific tasks. When you call this function, it executes the code inside it.",
    "In JavaScript, functions are first-class objects. This means they can be assigned to variables, passed as arguments, and returned from other functions.",
    "This is a function declaration. It's one way to define functions in JavaScript. The code inside only runs when you call the function."
  ],
  general: [
    "I can help you with debugging, code review, or explaining concepts. What would you like to know?",
    "I'm here to assist with your code! I can analyze bugs, suggest improvements, or explain how things work.",
    "Feel free to ask me about specific parts of your code. I can help with syntax, logic, best practices, and more!"
  ]
};

function getRandomResponse(responses) {
  return responses[Math.floor(Math.random() * responses.length)];
}

function generateMockAIResponse(code, question, language) {
  const lowerQuestion = question.toLowerCase();
  
  // Analyze the question and provide appropriate response
  if (lowerQuestion.includes('what') && lowerQuestion.includes('do')) {
    return getRandomResponse(mockAIResponses.whatDoesItDo);
  } else if (lowerQuestion.includes('bug') || lowerQuestion.includes('error') || lowerQuestion.includes('fix')) {
    return getRandomResponse(mockAIResponses.bugFix);
  } else if (lowerQuestion.includes('improve') || lowerQuestion.includes('better') || lowerQuestion.includes('optimize')) {
    return getRandomResponse(mockAIResponses.improvement);
  } else if (lowerQuestion.includes('explain') || lowerQuestion.includes('how') || lowerQuestion.includes('why')) {
    return getRandomResponse(mockAIResponses.explain);
  } else {
    return getRandomResponse(mockAIResponses.general);
  }
}

// Ask AI endpoint
router.post('/ask', async (req, res) => {
  try {
    const { code, question, language } = req.body;

    console.log('AI request received:', { question, language });

    // Simulate AI "thinking" time
    await new Promise(resolve => setTimeout(resolve, 800));

    const aiResponse = generateMockAIResponse(code, question, language);
    
    console.log('Mock AI response generated successfully');

    res.json({
      success: true,
      response: aiResponse
    });

  } catch (error) {
    console.error('AI Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get AI response'
    });
  }
});

module.exports = router;