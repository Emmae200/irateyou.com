// Global variables - Updated: 2024-01-15 15:30
console.log('SCRIPT.JS LOADED - VERSION 2.0');
let currentQuestionIndex = 0;
let userAnswers = {};
let userPreferences = {
  height: null,
  skin: null,
  focus: null
};
let socialMediaUsername = '';
let ratingHistory = JSON.parse(localStorage.getItem('ratingHistory')) || [];
let questionSet = [];
let ratingService = null; // Will be initialized when Firebase loads

// Question definitions with weights and categories
const questions = [
  // Physical Beauty Questions (40% weight)
  {
    id: 'smoothSkin',
    text: 'Does she have clear/smooth skin?',
    category: 'beauty',
    weight: 1.5,
    options: [
      { value: 'yes', label: 'Yes - Flawless', points: 1.5 },
      { value: 'good', label: 'Good - Minor blemishes', points: 1.0 },
      { value: 'average', label: 'Average', points: 0.5 },
      { value: 'no', label: 'No - Visible issues', points: 0 }
    ]
  },
  {
    id: 'premiumSkin',
    text: 'Does she have premium/glowing skin?',
    category: 'beauty',
    weight: 1.5,
    options: [
      { value: 'yes', label: 'Yes - Radiant glow', points: 1.5 },
      { value: 'good', label: 'Good - Well maintained', points: 1.0 },
      { value: 'average', label: 'Average', points: 0.5 },
      { value: 'no', label: 'No - Basic care', points: 0 }
    ]
  },
  {
    id: 'smile',
    text: 'How attractive is her smile?',
    category: 'beauty',
    weight: 1.5,
    options: [
      { value: 'stunning', label: 'Stunning - Mesmerizing', points: 1.5 },
      { value: 'attractive', label: 'Attractive', points: 1.0 },
      { value: 'average', label: 'Average', points: 0.5 },
      { value: 'unattractive', label: 'Unattractive', points: 0 }
    ]
  },
  {
    id: 'bodyShape',
    text: 'How would you rate her body shape?',
    category: 'beauty',
    weight: 2.0,
    options: [
      { value: 'excellent', label: 'Excellent - Perfect proportions', points: 2.0 },
      { value: 'good', label: 'Good - Well proportioned', points: 1.5 },
      { value: 'average', label: 'Average', points: 1.0 },
      { value: 'below', label: 'Below average', points: 0.5 }
    ]
  },
  {
    id: 'eyes',
    text: 'How attractive are her eyes?',
    category: 'beauty',
    weight: 1.0,
    options: [
      { value: 'beautiful', label: 'Beautiful - Captivating', points: 1.0 },
      { value: 'attractive', label: 'Attractive', points: 0.75 },
      { value: 'average', label: 'Average', points: 0.5 },
      { value: 'plain', label: 'Plain', points: 0.25 }
    ]
  },
  {
    id: 'hair',
    text: 'How well maintained is her hair?',
    category: 'beauty',
    weight: 1.0,
    options: [
      { value: 'perfect', label: 'Perfect - Styling goals', points: 1.0 },
      { value: 'well', label: 'Well maintained', points: 0.75 },
      { value: 'average', label: 'Average', points: 0.5 },
      { value: 'poor', label: 'Poor condition', points: 0.25 }
    ]
  },
  {
    id: 'height',
    text: 'What is her height?',
    category: 'beauty',
    weight: 1.0,
    options: [
      { value: 'very_short', label: 'Very short (under 5\'2")', points: 1.0 },
      { value: 'short', label: 'Short (5\'2" - 5\'5")', points: 1.0 },
      { value: 'average', label: 'Average (5\'6" - 5\'9")', points: 1.0 },
      { value: 'tall', label: 'Tall (5\'10" - 6\'1")', points: 1.0 },
      { value: 'very_tall', label: 'Very tall (over 6\'1")', points: 1.0 }
    ]
  },
  {
    id: 'skinTone',
    text: 'What is her skin tone?',
    category: 'beauty',
    weight: 1.0,
    options: [
      { value: 'very_light', label: 'Very light/fair', points: 1.0 },
      { value: 'light', label: 'Light', points: 1.0 },
      { value: 'medium', label: 'Medium', points: 1.0 },
      { value: 'olive', label: 'Olive', points: 1.0 },
      { value: 'dark', label: 'Dark', points: 1.0 },
      { value: 'very_dark', label: 'Very dark', points: 1.0 }
    ]
  },
  
  // Personality Questions (35% weight)
  {
    id: 'personality',
    text: 'How would you describe her personality?',
    category: 'personality',
    weight: 2.0,
    options: [
      { value: 'amazing', label: 'Amazing - Magnetic personality', points: 2.0 },
      { value: 'great', label: 'Great - Very likable', points: 1.5 },
      { value: 'good', label: 'Good - Generally pleasant', points: 1.0 },
      { value: 'average', label: 'Average', points: 0.5 },
      { value: 'poor', label: 'Poor - Difficult to be around', points: 0 }
    ]
  },
  {
    id: 'intelligence',
    text: 'How intelligent does she appear?',
    category: 'personality',
    weight: 1.5,
    options: [
      { value: 'brilliant', label: 'Brilliant - Very sharp', points: 1.5 },
      { value: 'smart', label: 'Smart - Above average', points: 1.0 },
      { value: 'average', label: 'Average', points: 0.75 },
      { value: 'below', label: 'Below average', points: 0.5 }
    ]
  },
  {
    id: 'humor',
    text: 'How good is her sense of humor?',
    category: 'personality',
    weight: 1.0,
    options: [
      { value: 'hilarious', label: 'Hilarious - Always funny', points: 1.0 },
      { value: 'funny', label: 'Funny - Good humor', points: 0.75 },
      { value: 'average', label: 'Average', points: 0.5 },
      { value: 'poor', label: 'Poor - Not funny', points: 0.25 }
    ]
  },
  
  // Style & Presentation (25% weight)
  {
    id: 'fashion',
    text: 'How would you rate her fashion sense?',
    category: 'style',
    weight: 1.5,
    options: [
      { value: 'fashionista', label: 'Fashionista - Trendsetter', points: 1.5 },
      { value: 'stylish', label: 'Stylish - Well dressed', points: 1.0 },
      { value: 'average', label: 'Average', points: 0.75 },
      { value: 'poor', label: 'Poor - Bad fashion choices', points: 0.5 }
    ]
  },
  {
    id: 'grooming',
    text: 'How well groomed does she appear?',
    category: 'style',
    weight: 1.0,
    options: [
      { value: 'impeccable', label: 'Impeccable - Perfect grooming', points: 1.0 },
      { value: 'well', label: 'Well groomed', points: 0.75 },
      { value: 'average', label: 'Average', points: 0.5 },
      { value: 'poor', label: 'Poor grooming', points: 0.25 }
    ]
  }
];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
  // Set total questions count
  const totalQuestionsElement = document.getElementById('total-questions');
  if (totalQuestionsElement) {
    totalQuestionsElement.textContent = questions.length;
  }
  
  // Load rating history from localStorage
  loadRatingHistory();
  
  // Load user preferences from localStorage
  const savedPreferences = localStorage.getItem('userPreferences');
  if (savedPreferences) {
    const parsed = JSON.parse(savedPreferences);
    userPreferences.height = parsed.height;
    userPreferences.skin = parsed.skin;
    userPreferences.focus = parsed.focus;
  }
  
  // Check for username parameter in URL
  const urlParams = new URLSearchParams(window.location.search);
  const usernameParam = urlParams.get('username');
  if (usernameParam) {
    document.getElementById('socialMediaUsername').value = usernameParam;
  }
});

function startRatingFromWelcome() {
  // Get user preferences from welcome screen
  userPreferences = {
    height: document.getElementById('heightPreference').value,
    skin: document.getElementById('skinPreference').value,
    focus: document.getElementById('ratingFocus').value
  };
  
  // Save preferences to localStorage
  localStorage.setItem('userPreferences', JSON.stringify(userPreferences));
  
  // Hide welcome screen and show name input section
  document.getElementById('welcome-container').style.display = 'none';
  document.getElementById('name-container').style.display = 'block';
}

function skipName() {
  // User chose to skip username input
  socialMediaUsername = '';
  
  // Hide name container and show rating questions
  document.getElementById('name-container').style.display = 'none';
  document.getElementById('rating-container').style.display = 'block';
  
  // Load first question
  loadQuestion(0);
}

function continueWithName() {
  console.log('continueWithName called');
  
  // Get the username from input
  const usernameInput = document.getElementById('socialMediaUsername');
  socialMediaUsername = usernameInput.value.trim();
  
  console.log('Username:', socialMediaUsername);
  console.log('User preferences:', userPreferences);
  
  // Validate username format
  if (socialMediaUsername === '') {
    showWarning('Username Required', 'Please enter a username or click "Skip & Continue"');
    return;
  }
  
  // Basic username validation (alphanumeric, underscore, dot only)
  const usernameRegex = /^[a-zA-Z0-9._]+$/;
  if (!usernameRegex.test(socialMediaUsername)) {
    showWarning('Invalid Username', 'Username can only contain letters, numbers, underscores, and dots.');
    return;
  }
  
  // Length validation
  if (socialMediaUsername.length > 30) {
    showWarning('Username Too Long', 'Username must be 30 characters or less.');
    return;
  }
  
  // Start rating questions directly since preferences are already collected
  console.log('Starting rating questions with username:', socialMediaUsername);
  startRatingQuestions();
}

function startRatingQuestions() {
  // Hide name container and show rating questions
  document.getElementById('name-container').style.display = 'none';
  document.getElementById('rating-container').style.display = 'block';
  
  // Load first question
  loadQuestion(0);
}



function loadQuestion(index) {
  if (index < 0 || index >= questions.length) return;
  
  currentQuestionIndex = index;
  const question = questions[index];
  
  // Update progress
  updateProgress();
  
  // Create question HTML
  const questionHTML = `
    <div class="question">
      <h3>${question.text}</h3>
      <div class="options">
        ${question.options.map(option => `
          <label class="option">
            <input type="radio" name="${question.id}" value="${option.value}" 
                   ${userAnswers[question.id] === option.value ? 'checked' : ''}>
            <span class="option-text">${option.label}</span>
          </label>
        `).join('')}
      </div>
    </div>
  `;
  
  document.getElementById('question-container').innerHTML = questionHTML;
  
  // Update navigation buttons
  updateNavigationButtons();
}

function updateProgress() {
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  document.getElementById('progress-fill').style.width = progress + '%';
  document.getElementById('current-question').textContent = currentQuestionIndex + 1;
}

function updateNavigationButtons() {
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const finishBtn = document.getElementById('finish-btn');
  
  // Show/hide previous button
  prevBtn.style.display = currentQuestionIndex > 0 ? 'inline-block' : 'none';
  
  // Show/hide next/finish button
  if (currentQuestionIndex === questions.length - 1) {
    nextBtn.style.display = 'none';
    finishBtn.style.display = 'inline-block';
  } else {
    nextBtn.style.display = 'inline-block';
    finishBtn.style.display = 'none';
  }
}

function nextQuestion() {
  // Save current answer
  const currentQuestion = questions[currentQuestionIndex];
  const selectedOption = document.querySelector(`input[name="${currentQuestion.id}"]:checked`);
  
  if (!selectedOption) {
    showWarning('Answer Required', 'Please select an answer before continuing.');
    return;
  }
  
  userAnswers[currentQuestion.id] = selectedOption.value;
  
  // Move to next question
  if (currentQuestionIndex < questions.length - 1) {
    loadQuestion(currentQuestionIndex + 1);
  }
}

function previousQuestion() {
  if (currentQuestionIndex > 0) {
    loadQuestion(currentQuestionIndex - 1);
  }
}

function calculateFinalScore() {
  // Save last answer
  const currentQuestion = questions[currentQuestionIndex];
  const selectedOption = document.querySelector(`input[name="${currentQuestion.id}"]:checked`);
  
  if (!selectedOption) {
    showWarning('Answer Required', 'Please select an answer before calculating the rating.');
    return;
  }
  
  userAnswers[currentQuestion.id] = selectedOption.value;
  
  // Calculate score
  let totalScore = 0;
  let maxPossibleScore = 0;
  const categoryScores = { beauty: 0, personality: 0, style: 0 };
  const categoryMaxScores = { beauty: 0, personality: 0, style: 0 };
  
  questions.forEach(question => {
    const answer = userAnswers[question.id];
    const option = question.options.find(opt => opt.value === answer);
    
    if (option) {
      let points = option.points * question.weight;
      
      // Apply preference-based scoring for height and skin tone
      if (question.id === 'height') {
        if (answer !== userPreferences.height) {
          points = 0; // No points if height doesn't match preference
        }
      } else if (question.id === 'skinTone') {
        if (answer !== userPreferences.skin) {
          points = 0; // No points if skin tone doesn't match preference
        }
      }
      
      totalScore += points;
      categoryScores[question.category] += points;
      categoryMaxScores[question.category] += question.options[0].points * question.weight;
    }
    
    maxPossibleScore += question.options[0].points * question.weight;
  });
  
  // Normalize score to 10-point scale
  const finalScore = Math.round((totalScore / maxPossibleScore) * 10 * 100) / 100;
  
  // Ensure score is between 0.1 and 9.9 (no perfect 10s allowed)
  const clampedScore = Math.max(0.1, Math.min(9.9, finalScore));
  
  // Display results
  showResults(clampedScore, categoryScores, categoryMaxScores);
}

function showResults(score, categoryScores, categoryMaxScores) {
  document.getElementById('rating-container').style.display = 'none';
  document.getElementById('results-container').style.display = 'block';
  
  // Display final score
  document.getElementById('final-score').textContent = score.toFixed(1);
  
  // Set rating category
  const category = getRatingCategory(score);
  document.getElementById('rating-category').textContent = category;
  
  // Create breakdown chart
  createBreakdownChart(categoryScores, categoryMaxScores);
}

function getRatingCategory(score) {
  if (score >= 8.5) return 'Exceptional';
  if (score >= 7.5) return 'Excellent';
  if (score >= 6.5) return 'Very Good';
  if (score >= 5.5) return 'Good';
  if (score >= 4.5) return 'Above Average';
  if (score >= 3.5) return 'Average';
  if (score >= 2.5) return 'Below Average';
  if (score >= 1.5) return 'Poor';
  return 'Very Poor';
}

function createBreakdownChart(categoryScores, categoryMaxScores) {
  const breakdownHTML = `
    <div class="breakdown-grid">
      <div class="breakdown-item">
        <div class="breakdown-label">Beauty</div>
        <div class="breakdown-bar">
          <div class="breakdown-fill beauty-fill" style="width: ${(categoryScores.beauty / categoryMaxScores.beauty * 100)}%"></div>
        </div>
        <div class="breakdown-score">${(categoryScores.beauty / categoryMaxScores.beauty * 10).toFixed(1)}/10</div>
      </div>
      <div class="breakdown-item">
        <div class="breakdown-label">Personality</div>
        <div class="breakdown-bar">
          <div class="breakdown-fill personality-fill" style="width: ${(categoryScores.personality / categoryMaxScores.personality * 100)}%"></div>
        </div>
        <div class="breakdown-score">${(categoryScores.personality / categoryMaxScores.personality * 10).toFixed(1)}/10</div>
      </div>
      <div class="breakdown-item">
        <div class="breakdown-label">Style</div>
        <div class="breakdown-bar">
          <div class="breakdown-fill style-fill" style="width: ${(categoryScores.style / categoryMaxScores.style * 100)}%"></div>
        </div>
        <div class="breakdown-score">${(categoryScores.style / categoryMaxScores.style * 10).toFixed(1)}/10</div>
      </div>
    </div>
  `;
  
  document.getElementById('breakdown-chart').innerHTML = breakdownHTML;
}

async function saveRating() {
  const rating = {
    id: Date.now(),
    date: new Date().toLocaleDateString(),
    score: parseFloat(document.getElementById('final-score').textContent),
    category: document.getElementById('rating-category').textContent,
    socialMediaUsername: socialMediaUsername, // Save the social media username
    answers: { ...userAnswers },
    preferences: { ...userPreferences }
  };
  
  console.log('Saving rating:', rating);
  console.log('ratingService available:', !!window.ratingService);
  console.log('socialMediaUsername:', socialMediaUsername);
  
  // Show loading animation
  showLoading('Saving Rating...', 'Please wait while we save your rating');
  
  // Save to localStorage (for backward compatibility)
  ratingHistory.push(rating);
  localStorage.setItem('ratingHistory', JSON.stringify(ratingHistory));
  
  // Save to Firebase if available
  if (window.ratingService && socialMediaUsername) {
    try {
      console.log('Attempting to save to Firebase...');
      const result = await window.ratingService.savePublicRating(rating);
      console.log('Firebase save result:', result);
      
      // Hide loading and show result
      hideLoading();
      
      if (result.success) {
        if (result.isUpdate) {
          showSuccess('Rating Updated!', 'Your rating has been updated successfully!');
        } else {
          showSuccess('Rating Saved!', 'Your rating has been saved successfully!');
        }
      } else {
        showWarning('Save Failed', result.message);
      }
    } catch (error) {
      console.error('Error saving to Firebase:', error);
      hideLoading();
      showWarning('Connection Error', 'Rating saved locally, but failed to save publicly. Please check your internet connection.');
    }
  } else {
    console.log('Firebase not available or no username provided');
    hideLoading();
    showSuccess('Rating Saved!', 'Your rating has been saved successfully!');
  }
}

function shareRating() {
  const score = document.getElementById('final-score').textContent;
  const category = document.getElementById('rating-category').textContent;
  
  let shareText = `I just rated someone ${score}/10 (${category}) on iRateYou.com! 🎯✨`;
  
  // Include username if available
  if (socialMediaUsername) {
    shareText = `I just rated @${socialMediaUsername} ${score}/10 (${category}) on iRateYou.com! 🎯✨`;
  }
  
  if (navigator.share) {
    navigator.share({
      title: 'My Rating Result',
      text: shareText,
      url: window.location.href
    });
  } else {
    // Fallback: copy to clipboard
    navigator.clipboard.writeText(shareText).then(() => {
      alert('Rating copied to clipboard!');
    });
  }
}

function startNewRating() {
  // Reset everything
  currentQuestionIndex = 0;
  userAnswers = {};
  userPreferences = {};
  socialMediaUsername = '';
  
  // Show welcome screen
  document.getElementById('results-container').style.display = 'none';
  document.getElementById('welcome-container').style.display = 'block';
  
  // Reset form
  document.getElementById('heightPreference').selectedIndex = 0;
  document.getElementById('skinPreference').selectedIndex = 0;
  document.getElementById('ratingFocus').selectedIndex = 0;
  document.getElementById('socialMediaUsername').value = '';
}

function showHistory() {
  document.getElementById('history-modal').style.display = 'block';
  displayRatingHistory();
}

function showStats() {
  document.getElementById('stats-modal').style.display = 'block';
  displayStatistics();
}

function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

function displayRatingHistory() {
  const historyList = document.getElementById('history-list');
  
  if (ratingHistory.length === 0) {
    historyList.innerHTML = '<p class="no-history">No ratings saved yet.</p>';
    return;
  }
  
  const historyHTML = ratingHistory.map(rating => `
    <div class="history-item">
      <div class="history-score">${rating.score}/10</div>
      <div class="history-details">
        <div class="history-category">${rating.category}</div>
        <div class="history-date">${rating.date}</div>
        ${rating.socialMediaUsername ? `<div class="history-name">@${rating.socialMediaUsername}</div>` : ''}
      </div>
      <button onclick="deleteRating(${rating.id})" class="delete-btn">
        <i class="fas fa-trash"></i>
      </button>
    </div>
  `).join('');
  
  historyList.innerHTML = historyHTML;
}

function displayStatistics() {
  const statsContent = document.getElementById('stats-content');
  
  if (ratingHistory.length === 0) {
    statsContent.innerHTML = '<p class="no-stats">No ratings to analyze yet.</p>';
    return;
  }
  
  const totalRatings = ratingHistory.length;
  const averageScore = (ratingHistory.reduce((sum, r) => sum + r.score, 0) / totalRatings).toFixed(1);
  const highestScore = Math.max(...ratingHistory.map(r => r.score));
  const lowestScore = Math.min(...ratingHistory.map(r => r.score));
  
  const statsHTML = `
    <div class="stats-grid">
      <div class="stat-item">
        <div class="stat-number">${totalRatings}</div>
        <div class="stat-label">Total Ratings</div>
      </div>
      <div class="stat-item">
        <div class="stat-number">${averageScore}</div>
        <div class="stat-label">Average Score</div>
      </div>
      <div class="stat-item">
        <div class="stat-number">${highestScore}</div>
        <div class="stat-label">Highest Score</div>
      </div>
      <div class="stat-item">
        <div class="stat-number">${lowestScore}</div>
        <div class="stat-label">Lowest Score</div>
      </div>
    </div>
  `;
  
  statsContent.innerHTML = statsHTML;
}

function deleteRating(ratingId) {
  showConfirm(
    'Delete Rating',
    'Are you sure you want to delete this rating? This action cannot be undone.',
    () => {
      ratingHistory = ratingHistory.filter(r => r.id !== ratingId);
      localStorage.setItem('ratingHistory', JSON.stringify(ratingHistory));
      displayRatingHistory();
      displayStatistics();
      showSuccess('Rating Deleted', 'Your rating has been deleted successfully.');
    },
    () => {
      // User cancelled, do nothing
    }
  );
}

function loadRatingHistory() {
  // This function is called on page load to initialize history
  // The actual loading is done in the DOMContentLoaded event
}

// Close modals when clicking outside
window.onclick = function(event) {
  if (event.target.classList.contains('modal')) {
    event.target.style.display = 'none';
  }
}
