// UI Helper Functions for Custom Popups and Loading

// Show custom popup
function showPopup(options) {
  const popup = document.getElementById('custom-popup');
  const icon = document.getElementById('popup-icon');
  const title = document.getElementById('popup-title');
  const message = document.getElementById('popup-message');
  const buttons = document.getElementById('popup-buttons');

  // Set icon
  icon.className = `popup-icon ${options.type || 'info'}`;
  icon.innerHTML = options.icon || 'ℹ️';

  // Set title and message
  title.textContent = options.title || 'Information';
  message.textContent = options.message || '';

  // Clear and set buttons
  buttons.innerHTML = '';
  
  if (options.buttons) {
    options.buttons.forEach(button => {
      const btn = document.createElement('button');
      btn.className = `popup-btn ${button.type || 'primary'}`;
      btn.textContent = button.text;
      btn.onclick = () => {
        hidePopup();
        if (button.onclick) button.onclick();
      };
      buttons.appendChild(btn);
    });
  } else {
    // Default OK button
    const okBtn = document.createElement('button');
    okBtn.className = 'popup-btn primary';
    okBtn.textContent = 'OK';
    okBtn.onclick = hidePopup;
    buttons.appendChild(okBtn);
  }

  // Show popup
  popup.classList.add('show');
}

// Hide custom popup
function hidePopup() {
  const popup = document.getElementById('custom-popup');
  popup.classList.remove('show');
}

// Show loading overlay
function showLoading(text = 'Saving...', subtext = 'Please wait while we save your rating') {
  const overlay = document.getElementById('loading-overlay');
  const loadingText = document.getElementById('loading-text');
  const loadingSubtext = document.getElementById('loading-subtext');

  loadingText.textContent = text;
  loadingSubtext.textContent = subtext;
  overlay.classList.add('show');
}

// Hide loading overlay
function hideLoading() {
  const overlay = document.getElementById('loading-overlay');
  overlay.classList.remove('show');
}

// Show success message
function showSuccess(title, message) {
  showPopup({
    type: 'success',
    icon: '✅',
    title: title,
    message: message
  });
}

// Show warning message
function showWarning(title, message) {
  showPopup({
    type: 'warning',
    icon: '⚠️',
    title: title,
    message: message
  });
}

// Show info message
function showInfo(title, message) {
  showPopup({
    type: 'info',
    icon: 'ℹ️',
    title: title,
    message: message
  });
}

// Show confirmation dialog
function showConfirm(title, message, onConfirm, onCancel) {
  showPopup({
    type: 'warning',
    icon: '❓',
    title: title,
    message: message,
    buttons: [
      {
        text: 'Cancel',
        type: 'secondary',
        onclick: onCancel
      },
      {
        text: 'Confirm',
        type: 'primary',
        onclick: onConfirm
      }
    ]
  });
}

// Close popup when clicking outside
document.addEventListener('click', function(event) {
  const popup = document.getElementById('custom-popup');
  if (event.target === popup) {
    hidePopup();
  }
});

// Close popup with Escape key
document.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    hidePopup();
  }
});

