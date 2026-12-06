// Popup script for AI Text Meaning Extractor

console.log('[Popup] Script loaded');

document.addEventListener('DOMContentLoaded', async () => {
  console.log('[Popup] DOM loaded, initializing');
  
  const apiKeyInput = document.getElementById('apiKey');
  const toggleKeyBtn = document.getElementById('toggleKey');
  const saveKeyBtn = document.getElementById('saveKey');
  const testKeyBtn = document.getElementById('testKey');
  const statusDiv = document.getElementById('status');

  // Load saved API key
  console.log('[Popup] Loading saved API key');
  const result = await chrome.storage.sync.get(['apiKey']);
  if (result.apiKey) {
    console.log('[Popup] API key found in storage');
    apiKeyInput.value = result.apiKey;
    showStatus('API key loaded', 'success');
  } else {
    console.log('[Popup] No API key found in storage');
  }

  // Toggle API key visibility
  toggleKeyBtn.addEventListener('click', () => {
    console.log('[Popup] Toggle key visibility clicked');
    if (apiKeyInput.type === 'password') {
      apiKeyInput.type = 'text';
      toggleKeyBtn.textContent = '🙈';
      console.log('[Popup] API key now visible');
    } else {
      apiKeyInput.type = 'password';
      toggleKeyBtn.textContent = '👁️';
      console.log('[Popup] API key now hidden');
    }
  });

  // Save API key
  saveKeyBtn.addEventListener('click', async () => {
    console.log('[Popup] Save button clicked');
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
      console.warn('[Popup] No API key entered');
      showStatus('Please enter an API key', 'error');
      return;
    }

    try {
      console.log('[Popup] Saving API key to storage');
      await chrome.storage.sync.set({ apiKey });
      console.log('[Popup] API key saved successfully');
      showStatus('API key saved successfully!', 'success');
    } catch (error) {
      console.error('[Popup] Failed to save API key:', error);
      showStatus('Failed to save API key', 'error');
    }
  });

  // Test API connection
  testKeyBtn.addEventListener('click', async () => {
    console.log('[Popup] Test connection clicked');
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
      console.warn('[Popup] No API key to test');
      showStatus('Please enter an API key first', 'error');
      return;
    }

    showStatus('Testing connection...', 'info');
    testKeyBtn.disabled = true;
    testKeyBtn.classList.add('loading');
    console.log('[Popup] Testing API connection');

  try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
      console.log('[Popup] Sending test request to API');
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: "Test connection"
            }]
          }]
        })
      });

      console.log('[Popup] Test response status:', response.status);

      if (response.ok) {
        console.log('[Popup] Connection successful');
        showStatus('✅ Connection successful!', 'success');
        // Auto-save the working key
        await chrome.storage.sync.set({ apiKey });
        console.log('[Popup] API key auto-saved');
      } else if (response.status === 401) {
        console.error('[Popup] Invalid API key');
        showStatus('❌ Invalid API key', 'error');
      } else if (response.status === 429) {
        console.warn('[Popup] Rate limit exceeded');
        showStatus('⚠️ Rate limit exceeded, but key is valid', 'success');
      } else {
        console.error('[Popup] Connection failed with status:', response.status);
        showStatus(`❌ Connection failed (${response.status})`, 'error');
      }
    } catch (error) {
      console.error('[Popup] Network error:', error);
      showStatus('❌ Network error - check your connection', 'error');
    } finally {
      testKeyBtn.disabled = false;
      testKeyBtn.classList.remove('loading');
      console.log('[Popup] Test completed');
    }
  });

  // Enable save button when typing
  apiKeyInput.addEventListener('input', () => {
    console.log('[Popup] API key input changed');
    saveKeyBtn.disabled = false;
  });

  function showStatus(message, type) {
    console.log('[Popup] Showing status:', message, type);
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    
    // Clear status after 5 seconds for success messages
    if (type === 'success') {
      setTimeout(() => {
        statusDiv.textContent = '';
        statusDiv.className = 'status';
        console.log('[Popup] Status cleared');
      }, 5000);
    }
  }
});