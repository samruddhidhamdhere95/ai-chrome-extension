// Background service worker for AI Text Meaning Extractor

console.log('[Background] Service worker loaded');

// Create context menu when extension is installed
chrome.runtime.onInstalled.addListener(() => {
    console.log('[Background] Extension installed, creating context menu');
    chrome.contextMenus.create({
        id: "explainText",
        title: "Explain with AI",
        contexts: ["selection"]
    });
    console.log('[Background] Context menu created');
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    console.log(tab);
    console.log('[Background] Context menu clicked', {
        menuItemId: info.menuItemId,
        selectionText: info.selectionText?.substring(0, 50),
        tabId: tab?.id
    });

    if (info.menuItemId === "explainText" && info.selectionText) {
        // If tab.id is -1 or invalid, try to get the active tab
        let targetTabId = tab?.id;

        if (!targetTabId || targetTabId < 0) {
            console.log('[Background] Invalid tab ID, getting active tab');
            try {
                const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
                if (activeTab && activeTab.id >= 0) {
                    targetTabId = activeTab.id;
                    console.log('[Background] Using active tab ID:', targetTabId);
                } else {
                    console.error('[Background] Cannot get valid tab ID. Are you on a chrome:// page?');
                    return;
                }
            } catch (error) {
                console.error('[Background] Error getting active tab:', error);
                return;
            }
        }

        // Check if we're on a restricted page
        if (tab?.url && (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://'))) {
            console.error('[Background] Cannot run on chrome:// or extension pages');
            return;
        }

        console.log('[Background] Valid context menu click, handling text explanation');
        handleTextExplanation(info.selectionText, targetTabId);
    } else {
        console.warn('[Background] Invalid context menu click - missing required data');
    }
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('[Background] Message received:', {
        action: request.action,
        text: request.text?.substring(0, 50),
        senderId: sender.tab?.id
    });

    if (request.action === "explainText") {
        if (sender.tab && sender.tab.id) {
            console.log('[Background] Handling explainText from content script');
            handleTextExplanation(request.text, sender.tab.id);
        } else {
            console.error('[Background] Invalid sender tab:', sender);
        }
    } else if (request.action === "getApiKey") {
        console.log('[Background] Getting API key');
        getApiKey().then(sendResponse);
        return true; // Keep message channel open for async response
    }
});

// Ensure content script is loaded on the tab
async function ensureContentScriptLoaded(tabId) {
    console.log('[Background] Checking if content script is loaded on tab:', tabId);
    
    try {
        // Try to ping the content script
        await chrome.tabs.sendMessage(tabId, { action: "ping" });
        console.log('[Background] Content script already loaded');
        return true;
    } catch (error) {
        console.log('[Background] Content script not loaded, injecting now...');
        
        try {
            // Inject the content script
            await chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['content.js']
            });
            
            // Inject the CSS
            await chrome.scripting.insertCSS({
                target: { tabId: tabId },
                files: ['content.css']
            });
            
            console.log('[Background] Content script injected successfully');
            
            // Wait a bit for the script to initialize
            await new Promise(resolve => setTimeout(resolve, 200));
            return true;
        } catch (injectError) {
            console.error('[Background] Failed to inject content script:', injectError);
            return false;
        }
    }
}

async function handleTextExplanation(text, tabId) {
    console.log('[Background]', {text})
    console.log('[Background] handleTextExplanation called', { textLength: text?.length, tabId });

    try {
        // Validate tabId
        if (!tabId || tabId < 0) {
            console.error('[Background] Invalid tab ID:', tabId);
            console.error('[Background] This usually means you are on a chrome:// page or extension page');
            console.error('[Background] Please try on a regular webpage like google.com or wikipedia.org');
            return;
        }

        // Ensure content script is loaded
        console.log('[Background] Ensuring content script is loaded');
        const scriptLoaded = await ensureContentScriptLoaded(tabId);
        if (!scriptLoaded) {
            console.error('[Background] Cannot load content script on this page');
            return;
        }

        console.log('[Background] Sending loading state to tab:', tabId);
        // Show loading state
        try {
            await chrome.tabs.sendMessage(tabId, {
                action: "showLoading",
                text: text
            });
            console.log('[Background] Loading message sent successfully');
        } catch (err) {
            console.error('[Background] Error sending loading message:', err);
            console.error('[Background] This might mean the content script is not loaded on this page');
            console.error('[Background] Make sure you are on a regular webpage, not a chrome:// or extension page');
            return;
        }

        console.log('[Background] Getting API key');
        const apiKey = await getApiKey();
        if (!apiKey) {
            console.error('[Background] No API key found');
            chrome.tabs.sendMessage(tabId, {
                action: "showError",
                error: "API key not configured. Please set it in the extension popup."
            }).catch(err => console.error('[Background] Error sending error message:', err));
            return;
        }
        console.log('[Background] API key found, length:', apiKey.length);

        console.log('[Background] Calling AI API');
        const explanation = await callAI(text, apiKey);
        console.log('[Background] AI response received, length:', explanation?.length);

        console.log('[Background] Sending explanation to tab:', tabId);
        chrome.tabs.sendMessage(tabId, {
            action: "showExplanation",
            text: text,
            explanation: explanation
        }).catch(err => console.error('[Background] Error sending explanation:', err));

        console.log('[Background] handleTextExplanation completed successfully');
    } catch (error) {
        console.error('[Background] Error in handleTextExplanation:', error);
        if (tabId && tabId >= 0) {
            chrome.tabs.sendMessage(tabId, {
                action: "showError",
                error: error.message
            }).catch(err => console.error('[Background] Error sending error message:', err));
        }
    }
}

async function getApiKey() {
    console.log('[Background] Fetching API key from storage');
    const result = await chrome.storage.sync.get(['apiKey']);
    console.log('[Background] API key retrieved:', result.apiKey ? 'exists' : 'not found');
    return result.apiKey;
}

async function callAI(text, apiKey) {
    console.log('[Background] callAI started', { textLength: text.length });

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
    console.log('[Background] API URL:', url.replace(apiKey, 'HIDDEN'));

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: `Explain the meaning of the following word or phrase in simple, clear terms. Provide context and examples if helpful: "${text}"`
                }]
            }]
        })
    });

    console.log('[Background] API response status:', response.status, response.statusText);

    if (!response.ok) {
        console.error('[Background] API error response:', response.status);
        if (response.status === 401) {
            throw new Error('Invalid API key. Please check your Google AI Studio API key.');
        } else if (response.status === 429) {
            throw new Error('Rate limit exceeded. Please try again later.');
        } else {
            throw new Error(`API error: ${response.status}`);
        }
    }

    const data = await response.json();
    console.log('[Background] API response data:', JSON.stringify(data).substring(0, 200));

    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        const explanation = data.candidates[0].content.parts[0].text;
        console.log('[Background] Explanation extracted successfully');
        return explanation;
    } else {
        console.error('[Background] Unexpected API response structure:', data);
        throw new Error('No explanation received from AI');
    }
}