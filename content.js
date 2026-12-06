// Content script for AI Text Meaning Extractor

console.log('[Content] Script loaded');

let explanationPanel = null;
let selectedText = '';

// Initialize the extension
function init() {
  console.log('[Content] Initializing extension');
  createExplanationPanel();
  setupTextSelection();
  setupKeyboardShortcut();
  console.log('[Content] Initialization complete');
}

// Create the right-side explanation panel
function createExplanationPanel() {
  if (explanationPanel) {
    console.log('[Content] Panel already exists');
    return;
  }

  console.log('[Content] Creating explanation panel');
  explanationPanel = document.createElement('div');
  explanationPanel.id = 'ai-explanation-panel';
  explanationPanel.className = 'ai-panel-hidden';
  
  // Add inline styles to ensure visibility
  explanationPanel.style.cssText = `
    position: fixed !important;
    top: 20px !important;
    right: 20px !important;
    width: 350px !important;
    max-height: 80vh !important;
    background: #ffffff !important;
    border: 1px solid #e0e0e0 !important;
    border-radius: 8px !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15) !important;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    font-size: 14px !important;
    z-index: 2147483647 !important;
    transition: all 0.3s ease !important;
    overflow: hidden !important;
  `;
  
  explanationPanel.innerHTML = `
    <div class="ai-panel-header">
      <span class="ai-panel-title">AI Explanation</span>
      <button class="ai-panel-close" title="Close">&times;</button>
    </div>
    <div class="ai-panel-content">
      <div class="ai-selected-text"></div>
      <div class="ai-explanation"></div>
    </div>
  `;

  document.body.appendChild(explanationPanel);
  console.log('[Content] Panel created and appended to body');
  console.log('[Content] Panel element:', explanationPanel);
  console.log('[Content] Panel in DOM:', document.getElementById('ai-explanation-panel'));

  // Add close button functionality
  explanationPanel.querySelector('.ai-panel-close').addEventListener('click', () => {
    console.log('[Content] Close button clicked');
    hidePanel();
  });
}

// Setup text selection detection
function setupTextSelection() {
  console.log('[Content] Setting up text selection listeners');
  document.addEventListener('mouseup', handleTextSelection);
  document.addEventListener('keyup', handleTextSelection);
}

// Setup keyboard shortcut (Ctrl+Shift+E)
function setupKeyboardShortcut() {
  console.log('[Content] Setting up keyboard shortcut (Ctrl+Shift+E)');
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'E') {
      console.log('[Content] Keyboard shortcut triggered');
      e.preventDefault();
      const selection = window.getSelection();
      if (selection.toString().trim()) {
        console.log('[Content] Text selected via keyboard:', selection.toString().substring(0, 50));
        explainSelectedText(selection.toString().trim());
      } else {
        console.log('[Content] No text selected');
      }
    }
  });
}

function handleTextSelection() {
  const selection = window.getSelection();
  selectedText = selection.toString().trim();
  
  if (selectedText && selectedText.length > 0) {
    console.log('[Content] Text selected:', selectedText.substring(0, 50));
    // Optional: Auto-explain on selection (uncomment if desired)
    // explainSelectedText(selectedText);
  }
}

function explainSelectedText(text) {
  if (!text) {
    console.log('[Content] No text to explain');
    return;
  }
  
  console.log('[Content] Sending explainText message to background');
  chrome.runtime.sendMessage({
    action: "explainText",
    text: text
  });
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[Content] Message received from background:', request.action);
  
  switch (request.action) {
    case 'showLoading':
      console.log('[Content] Showing loading state');
      showLoading(request.text);
      break;
    case 'showExplanation':
      console.log('[Content] Showing explanation');
      showExplanation(request.text, request.explanation);
      break;
    case 'showError':
      console.log('[Content] Showing error:', request.error);
      showError(request.error);
      break;
    default:
      console.warn('[Content] Unknown action:', request.action);
  }
});

function showLoading(text) {
  console.log('[Content] showLoading called');
  if (!explanationPanel) {
    console.error('[Content] Panel not found!');
    return;
  }
  
  const selectedTextEl = explanationPanel.querySelector('.ai-selected-text');
  const explanationEl = explanationPanel.querySelector('.ai-explanation');
  
  selectedTextEl.innerHTML = `<strong>Selected:</strong> "${text}"`;
  explanationEl.innerHTML = `
    <div class="ai-loading">
      <div class="ai-spinner"></div>
      <span>Getting explanation...</span>
    </div>
  `;
  
  showPanel();
}

function showExplanation(text, explanation) {
  console.log('[Content] showExplanation called');
  if (!explanationPanel) {
    console.error('[Content] Panel not found!');
    return;
  }
  
  const selectedTextEl = explanationPanel.querySelector('.ai-selected-text');
  const explanationEl = explanationPanel.querySelector('.ai-explanation');
  
  selectedTextEl.innerHTML = `<strong>Selected:</strong> "${text}"`;
  explanationEl.innerHTML = `<div class="ai-result"  style="color:#000">${explanation.replace(/\n/g, '<br>')}</div>`;
  
  showPanel();
}

function showError(error) {
  console.log('[Content] showError called:', error);
  if (!explanationPanel) {
    console.error('[Content] Panel not found!');
    return;
  }
  
  const explanationEl = explanationPanel.querySelector('.ai-explanation');
  explanationEl.innerHTML = `
    <div class="ai-error">
      <strong>Error:</strong> ${error}
    </div>
  `;
  
  showPanel();
}

function showPanel() {
  console.log('[Content] Showing panel');
  if (explanationPanel) {
    // Use both class and inline style to ensure visibility
    explanationPanel.className = 'ai-panel-visible';
    explanationPanel.style.transform = 'translateX(0)';
    explanationPanel.style.opacity = '1';
    explanationPanel.style.pointerEvents = 'all';
    console.log('[Content] Panel should now be visible');
    console.log('[Content] Panel styles:', {
      className: explanationPanel.className,
      transform: explanationPanel.style.transform,
      opacity: explanationPanel.style.opacity,
      display: window.getComputedStyle(explanationPanel).display,
      visibility: window.getComputedStyle(explanationPanel).visibility
    });
  } else {
    console.error('[Content] Cannot show panel - panel is null');
  }
}

function hidePanel() {
  console.log('[Content] Hiding panel');
  if (explanationPanel) {
    explanationPanel.className = 'ai-panel-hidden';
    explanationPanel.style.transform = 'translateX(100%)';
    explanationPanel.style.opacity = '0';
    explanationPanel.style.pointerEvents = 'none';
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  console.log('[Content] DOM still loading, waiting for DOMContentLoaded');
  document.addEventListener('DOMContentLoaded', init);
} else {
  console.log('[Content] DOM already loaded, initializing immediately');
  init();
}

// Test function - can be called from console
window.testAIPanel = function() {
  console.log('[Content] Test function called');
  if (!explanationPanel) {
    console.error('[Content] Panel not created yet, creating now...');
    createExplanationPanel();
  }
  showExplanation('test word', 'This is a test explanation to verify the panel is working correctly. If you can see this, the panel is functioning properly!');
};

console.log('[Content] Test function available: window.testAIPanel()');