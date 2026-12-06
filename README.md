# AI Text Meaning Extractor - Chrome Extension

A Chrome extension that allows users to select any text on a webpage and get AI-powered explanations displayed in a convenient right-side panel.

## Features

- 🔍 **Text Selection**: Select any text on any webpage
- 🤖 **AI-Powered**: Uses Google AI Studio (Gemini) for intelligent explanations
- 📱 **Right-Side Panel**: Non-intrusive panel that slides in from the right
- ⚡ **Multiple Triggers**: Right-click menu, keyboard shortcut (Ctrl+Shift+E)
- 🎨 **Clean UI**: Modern, responsive design with dark mode support
- 🔒 **Secure**: API keys stored securely using Chrome Storage API

## Installation

### From Source (Development)

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder
5. The extension icon should appear in your toolbar

### Setup API Key

1. Get a free API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click the extension icon in your toolbar
3. Enter your API key and click "Save API Key"
4. Test the connection to ensure it's working

## Usage

### Method 1: Right-Click Menu
1. Select any text on a webpage
2. Right-click and choose "Explain with AI"
3. View the explanation in the right-side panel

### Method 2: Keyboard Shortcut
1. Select any text on a webpage
2. Press `Ctrl+Shift+E`
3. View the explanation in the right-side panel

### Method 3: Auto-Explain (Optional)
- Uncomment the auto-explain line in `content.js` to automatically explain selected text

## Project Structure

```
ai-text-extractor/
├── manifest.json          # Extension configuration
├── background.js          # Service worker for API calls
├── content.js            # Content script for text selection
├── content.css           # Styles for the explanation panel
├── popup.html            # Extension popup interface
├── popup.css             # Popup styles
├── popup.js              # Popup functionality
├── icons/                # Extension icons (16x16, 48x48, 128x128)
└── README.md             # This file
```

## Technical Details

### Architecture
- **Manifest V3**: Uses the latest Chrome extension format
- **Content Script**: Handles text selection and UI injection
- **Background Service Worker**: Manages API calls and context menus
- **Popup**: Configuration interface for API key management

### API Integration
- Uses Google AI Studio (Gemini Pro) for text explanations
- Secure API key storage via Chrome Storage API
- Error handling for rate limits and invalid keys
- Fallback messages for various error states

### Security Features
- API keys never exposed to content scripts
- All API calls handled by background service worker
- Secure storage using Chrome's built-in storage API
- Input sanitization and XSS protection

## Permissions Required

- `activeTab`: Access selected text on current tab
- `scripting`: Inject content script and styles
- `contextMenus`: Add right-click menu option
- `storage`: Store API key securely
- `host_permissions`: Access to Google AI API endpoints

## Browser Compatibility

- Chrome 88+ (Manifest V3 support)
- Chromium-based browsers (Edge, Brave, etc.)

## Development

### Local Development
1. Make changes to the source files
2. Go to `chrome://extensions/`
3. Click the refresh icon on your extension
4. Test your changes

### Adding New Features
- Modify `content.js` for UI changes
- Update `background.js` for API modifications
- Edit `popup.html/js/css` for configuration changes

## Troubleshooting

### Common Issues

**Extension not working:**
- Check if API key is configured
- Verify extension is enabled
- Check browser console for errors

**API errors:**
- Verify API key is valid
- Check internet connection
- Ensure you haven't exceeded rate limits

**Panel not showing:**
- Try refreshing the page
- Check if text is properly selected
- Verify extension permissions

## Future Enhancements

- [ ] Multi-language support
- [ ] Voice pronunciation
- [ ] Explanation history
- [ ] Offline dictionary fallback
- [ ] Custom explanation styles
- [ ] Dark/light mode toggle
- [ ] Keyboard navigation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use and modify as needed.

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review browser console for errors
3. Verify API key configuration
4. Test with different websites

---

**Note**: This extension requires a Google AI Studio API key to function. The free tier provides generous usage limits for personal use.