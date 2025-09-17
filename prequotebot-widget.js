/**
 * PreQuoteBot Standalone Widget
 * Version: 2.0.0
 * Embeddable chat widget for external websites
 */

(function(window, document) {
  'use strict';

  // Widget configuration
  const DEFAULT_CONFIG = {
    apiEndpoint: '/.netlify/functions/runworkflow',
    containerId: null,
    theme: 'light',
    position: 'bottom-right', // bottom-right, bottom-left, top-right, top-left
    openByDefault: false,
    showWelcomeMessage: true,
    welcomeMessage: "👋 Hi! I'm your PreQuote assistant. How can I help you today?",
    placeholder: "Type your message...",
    primaryColor: '#ffca2c',
    avatarText: 'PQ',
    companyName: 'PreQuote',
    enableFileUpload: false,
    enableEmojis: false,
    enableSoundNotifications: false,
    maxMessageLength: 1000,
    language: 'en'
  };
  
  class PreQuoteBotWidget {
    constructor(userConfig = {}) {
      this.config = { ...DEFAULT_CONFIG, ...userConfig };
      this.state = {
        isOpen: false,
        isTyping: false,
        sessionId: this.generateSessionId(),
        messageHistory: [],
        isMinimized: false
      };
      
      this.elements = {};
      this.eventHandlers = new Map();
      
      this.init();
    }
    
    init() {
      this.injectStyles();
      this.createWidget();
      this.bindEvents();
      this.loadStoredData();
      
      // Auto-open if configured
      if (this.config.openByDefault) {
        setTimeout(() => this.openWidget(), 1000);
      }
      
      // Show welcome message
      if (this.config.showWelcomeMessage) {
        this.addMessage(this.config.welcomeMessage, false);
      }
      
      console.log('PreQuoteBot Widget initialized', this.config);
    }
    
    injectStyles() {
      if (document.getElementById('prequotebot-styles')) return;
      
      const styles = document.createElement('style');
      styles.id = 'prequotebot-styles';
      styles.textContent = this.getWidgetCSS();
      document.head.appendChild(styles);
    }
    
    getWidgetCSS() {
      return `
        .prequotebot-widget {
          position: fixed;
          z-index: 999999;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          ${this.getPositionStyles()}
        }
        
        .prequotebot-bubble {
          width: 60px;
          height: 60px;
          background: ${this.config.primaryColor};
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 20px rgba(0,0,0,0.2);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          color: white;
          font-weight: bold;
          font-size: 16px;
        }
        
        .prequotebot-bubble:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 30px rgba(0,0,0,0.3);
        }
        
        .prequotebot-bubble.open {
          transform: scale(0.9);
        }
        
        .prequotebot-window {
          position: absolute;
          bottom: 80px;
          width: 380px;
          height: 500px;
          background: white;
          border-radius: 20px;
          box-shadow: 0 10px 50px rgba(0,0,0,0.2);
          transform: scale(0) translateY(20px);
          opacity: 0;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          overflow: hidden;
          ${this.config.position.includes('left') ? 'left: 0;' : 'right: 0;'}
        }
        
        .prequotebot-window.open {
          transform: scale(1) translateY(0);
          opacity: 1;
        }
        
        .prequotebot-header {
          background: linear-gradient(135deg, #111 0%, #333 100%);
          color: white;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        .prequotebot-avatar {
          width: 40px;
          height: 40px;
          background: ${this.config.primaryColor};
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 14px;
        }
        
        .prequotebot-info h3 {
          margin: 0;
          font-size: 16px;
        }
        
        .prequotebot-info p {
          margin: 0;
          font-size: 12px;
          opacity: 0.8;
        }
        
        .prequotebot-messages {
          height: 340px;
          overflow-y: auto;
          padding: 20px;
          background: #f8f9fa;
        }
        
        .prequotebot-message {
          margin-bottom: 16px;
          animation: fadeInUp 0.3s ease;
        }
        
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .prequotebot-message.user {
          display: flex;
          justify-content: flex-end;
        }
        
        .prequotebot-message.bot {
          display: flex;
          justify-content: flex-start;
        }
        
        .prequotebot-message-bubble {
          max-width: 75%;
          padding: 12px 16px;
          border-radius: 18px;
          font-size: 14px;
          line-height: 1.4;
          word-wrap: break-word;
        }
        
        .prequotebot-message.user .prequotebot-message-bubble {
          background: linear-gradient(135deg, #111 0%, #333 100%);
          color: white;
          border-bottom-right-radius: 4px;
        }
        
        .prequotebot-message.bot .prequotebot-message-bubble {
          background: white;
          color: #333;
          border: 1px solid #e1e5e9;
          border-bottom-left-radius: 4px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        
        .prequotebot-input {
          padding: 20px;
          background: white;
          border-top: 1px solid #e1e5e9;
          display: flex;
          gap: 12px;
        }
        
        .prequotebot-input-field {
          flex: 1;
          border: 1px solid #e1e5e9;
          border-radius: 24px;
          padding: 12px 16px;
          font-size: 14px;
          outline: none;
          resize: none;
          min-height: 20px;
          max-height: 100px;
        }
        
        .prequotebot-input-field:focus {
          border-color: ${this.config.primaryColor};
        }
        
        .prequotebot-send-btn {
          width: 44px;
          height: 44px;
          background: ${this.config.primaryColor};
          border: none;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
          color: white;
        }
        
        .prequotebot-send-btn:hover {
          transform: scale(1.05);
        }
        
        .prequotebot-send-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }
        
        .prequotebot-typing {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          background: white;
          border-radius: 18px;
          border-bottom-left-radius: 4px;
          border: 1px solid #e1e5e9;
          max-width: 75%;
        }
        
        .prequotebot-typing-dots {
          display: flex;
          gap: 4px;
        }
        
        .prequotebot-typing-dot {
          width: 6px;
          height: 6px;
          background: #999;
          border-radius: 50%;
          animation: typing 1.4s ease-in-out infinite both;
        }
        
        .prequotebot-typing-dot:nth-child(1) { animation-delay: -0.32s; }
        .prequotebot-typing-dot:nth-child(2) { animation-delay: -0.16s; }
        
        @keyframes typing {
          0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
          40% { transform: scale(1); opacity: 1; }
        }
        
        .prequotebot-notification-dot {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 12px;
          height: 12px;
          background: #ff4444;
          border-radius: 50%;
          border: 2px solid white;
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.2); opacity: 0.7; }
          100% { transform: scale(1); opacity: 1; }
        }
        
        .prequotebot-close-btn {
          position: absolute;
          top: 15px;
          right: 15px;
          width: 30px;
          height: 30px;
          background: rgba(255,255,255,0.2);
          border: none;
          border-radius: 50%;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          transition: background 0.2s ease;
        }
        
        .prequotebot-close-btn:hover {
          background: rgba(255,255,255,0.3);
        }
        
        @media (max-width: 480px) {
          .prequotebot-window {
            width: calc(100vw - 20px);
            height: 70vh;
            bottom: 80px;
            left: 10px;
            right: 10px;
          }
          
          .prequotebot-messages {
            height: calc(70vh - 140px);
          }
        }
      `;
    }
    
    getPositionStyles() {
      switch (this.config.position) {
        case 'bottom-left':
          return 'bottom: 20px; left: 20px;';
        case 'top-right':
          return 'top: 20px; right: 20px;';
        case 'top-left':
          return 'top: 20px; left: 20px;';
        default:
          return 'bottom: 20px; right: 20px;';
      }
    }
    
    createWidget() {
      // Create container
      const container = this.config.containerId 
        ? document.getElementById(this.config.containerId)
        : document.body;
      
      const widget = document.createElement('div');
      widget.className = 'prequotebot-widget';
      widget.innerHTML = `
        <div class="prequotebot-bubble" id="prequotebot-bubble">
          ${this.config.avatarText}
          <div class="prequotebot-notification-dot" id="prequotebot-notification" style="display: none;"></div>
        </div>
        <div class="prequotebot-window" id="prequotebot-window">
          <div class="prequotebot-header">
            <div class="prequotebot-avatar">${this.config.avatarText}</div>
            <div class="prequotebot-info">
              <h3>${this.config.companyName} Assistant</h3>
              <p>Online • Typically replies in a few minutes</p>
        </div>
            <button class="prequotebot-close-btn" id="prequotebot-close">×</button>
        </div>
          <div class="prequotebot-messages" id="prequotebot-messages"></div>
          <div class="prequotebot-input">
            <textarea class="prequotebot-input-field" id="prequotebot-input" 
                     placeholder="${this.config.placeholder}" 
                     maxlength="${this.config.maxMessageLength}"></textarea>
            <button class="prequotebot-send-btn" id="prequotebot-send">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
      </div>
    </div>
      `;
      
      container.appendChild(widget);
      
      // Store element references
      this.elements = {
        widget,
        bubble: widget.querySelector('#prequotebot-bubble'),
        window: widget.querySelector('#prequotebot-window'),
        messages: widget.querySelector('#prequotebot-messages'),
        input: widget.querySelector('#prequotebot-input'),
        sendBtn: widget.querySelector('#prequotebot-send'),
        closeBtn: widget.querySelector('#prequotebot-close'),
        notification: widget.querySelector('#prequotebot-notification')
      };
    }
    
    bindEvents() {
      // Bubble click
      this.elements.bubble.addEventListener('click', () => this.toggleWidget());
      
      // Close button
      this.elements.closeBtn.addEventListener('click', () => this.closeWidget());
      
      // Send button
      this.elements.sendBtn.addEventListener('click', () => this.sendMessage());
      
      // Enter key to send
      this.elements.input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendMessage();
        }
      });
      
      // Auto-resize textarea
      this.elements.input.addEventListener('input', () => {
        this.elements.input.style.height = 'auto';
        this.elements.input.style.height = Math.min(this.elements.input.scrollHeight, 100) + 'px';
      });
      
      // Click outside to close
      document.addEventListener('click', (e) => {
        if (this.state.isOpen && !this.elements.widget.contains(e.target)) {
          this.closeWidget();
        }
      });
      
      // Escape key to close
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.state.isOpen) {
          this.closeWidget();
        }
      });
    }
    
    toggleWidget() {
      if (this.state.isOpen) {
        this.closeWidget();
      } else {
        this.openWidget();
      }
    }
    
    openWidget() {
      this.state.isOpen = true;
      this.elements.bubble.classList.add('open');
      this.elements.window.classList.add('open');
      this.elements.notification.style.display = 'none';
      
      // Focus input
      setTimeout(() => {
        this.elements.input.focus();
      }, 300);
      
      this.trackEvent('widget_opened');
    }
    
    closeWidget() {
      this.state.isOpen = false;
      this.elements.bubble.classList.remove('open');
      this.elements.window.classList.remove('open');
      
      this.trackEvent('widget_closed');
    }
    
    async sendMessage() {
      const message = this.elements.input.value.trim();
      if (!message || this.state.isTyping) return;
      
      // Validate message length
      if (message.length > this.config.maxMessageLength) {
        this.showError(`Message too long. Maximum ${this.config.maxMessageLength} characters.`);
        return;
      }
      
      // Add user message
      this.addMessage(message, true);
      this.elements.input.value = '';
      this.elements.input.style.height = 'auto';
      
      // Show typing
      this.showTyping();
      
      try {
        const response = await this.callAPI(message);
        this.hideTyping();
        
        // Handle OpenAI workflow response
        if (response && response.choices && response.choices[0] && response.choices[0].message) {
          const responseMessage = response.choices[0].message.content;
          this.addMessage(responseMessage, false);
          this.trackEvent('message_received', { response_length: responseMessage.length });
        } else if (response && response.content) {
          // Fallback for direct content response
          this.addMessage(response.content, false);
          this.trackEvent('message_received', { response_length: response.content.length });
        } else {
          this.addMessage("I'm sorry, I didn't receive a proper response. Please try again.", false);
        }
        
      } catch (error) {
        this.hideTyping();
        this.handleError(error);
      }
    }
    
    async callAPI(message) {
      // Send simple payload for OpenAI workflow
      const payload = {
        message
      };
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);
      
      try {
        const response = await fetch(this.config.apiEndpoint, {
        method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          return await response.json();
        } else {
          const text = await response.text();
          return { message: text };
        }
        
      } catch (error) {
        clearTimeout(timeoutId);
        
        if (error.name === 'AbortError') {
          throw new Error('Request timeout - please try again');
        }
        
        throw error;
      }
    }
    
    addMessage(content, isUser = false) {
      const messageDiv = document.createElement('div');
      messageDiv.className = `prequotebot-message ${isUser ? 'user' : 'bot'}`;
      
      const bubbleDiv = document.createElement('div');
      bubbleDiv.className = 'prequotebot-message-bubble';
      bubbleDiv.textContent = content;
      
      messageDiv.appendChild(bubbleDiv);
      this.elements.messages.appendChild(messageDiv);
      
      // Save to history
      this.state.messageHistory.push({
        content,
        isUser,
        timestamp: Date.now()
      });
      
      this.saveToStorage();
      this.scrollToBottom();
      
      // Show notification if widget is closed
      if (!this.state.isOpen && !isUser) {
        this.elements.notification.style.display = 'block';
      }
      
      this.trackEvent('message_added', { 
        is_user: isUser, 
        message_length: content.length 
      });
    }
    
    showTyping() {
      this.state.isTyping = true;
      this.elements.sendBtn.disabled = true;
      
      const typingDiv = document.createElement('div');
      typingDiv.className = 'prequotebot-message bot';
      typingDiv.id = 'prequotebot-typing-indicator';
      typingDiv.innerHTML = `
        <div class="prequotebot-typing">
          <span>Assistant is typing</span>
          <div class="prequotebot-typing-dots">
            <div class="prequotebot-typing-dot"></div>
            <div class="prequotebot-typing-dot"></div>
            <div class="prequotebot-typing-dot"></div>
          </div>
        </div>
      `;
      
      this.elements.messages.appendChild(typingDiv);
      this.scrollToBottom();
    }
    
    hideTyping() {
      this.state.isTyping = false;
      this.elements.sendBtn.disabled = false;
      
      const typingIndicator = document.getElementById('prequotebot-typing-indicator');
      if (typingIndicator) {
        typingIndicator.remove();
      }
    }
    
    handleError(error) {
      console.error('PreQuoteBot Error:', error);
      
      let errorMessage = 'Something went wrong. Please try again.';
      
      if (error.message.includes('timeout')) {
        errorMessage = 'Request timed out. Please check your connection and try again.';
      } else if (error.message.includes('Failed to fetch')) {
        errorMessage = 'Unable to connect to our servers. Please try again later.';
      } else if (error.message.includes('429')) {
        errorMessage = 'Too many requests. Please wait a moment and try again.';
      }
      
      this.addMessage(`⚠️ ${errorMessage}`, false);
      this.trackEvent('error_occurred', { error_message: error.message });
    }
    
    showError(message) {
      this.addMessage(`⚠️ ${message}`, false);
    }
    
    scrollToBottom() {
      if (this.elements.messages) {
        this.elements.messages.scrollTop = this.elements.messages.scrollHeight;
      }
    }
    
    getRecentHistory(limit = 10) {
      return this.state.messageHistory
        .slice(-limit)
        .map(msg => ({
          role: msg.isUser ? 'user' : 'assistant',
          content: msg.content,
          timestamp: msg.timestamp
        }));
    }
    
    generateSessionId() {
      return 'widget_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    saveToStorage() {
      try {
        localStorage.setItem('prequotebot_session', this.state.sessionId);
        localStorage.setItem(`prequotebot_history_${this.state.sessionId}`, 
          JSON.stringify(this.state.messageHistory.slice(-50)) // Keep last 50 messages
        );
      } catch (e) {
        console.warn('Failed to save to localStorage:', e);
      }
    }
    
    loadStoredData() {
      try {
        const storedSessionId = localStorage.getItem('prequotebot_session');
        if (storedSessionId) {
          this.state.sessionId = storedSessionId;
          const storedHistory = localStorage.getItem(`prequotebot_history_${storedSessionId}`);
          if (storedHistory) {
            this.state.messageHistory = JSON.parse(storedHistory);
            // Restore messages (limit to last 5 for performance)
            this.state.messageHistory.slice(-5).forEach(msg => {
              this.addMessageToUI(msg.content, msg.isUser);
            });
          }
        }
    } catch (e) {
        console.warn('Failed to load from localStorage:', e);
      }
    }
    
    addMessageToUI(content, isUser) {
      const messageDiv = document.createElement('div');
      messageDiv.className = `prequotebot-message ${isUser ? 'user' : 'bot'}`;
      
      const bubbleDiv = document.createElement('div');
      bubbleDiv.className = 'prequotebot-message-bubble';
      bubbleDiv.textContent = content;
      
      messageDiv.appendChild(bubbleDiv);
      this.elements.messages.appendChild(messageDiv);
    }
    
    trackEvent(eventName, properties = {}) {
      if (window.gtag) {
        window.gtag('event', eventName, {
          event_category: 'PreQuoteBot_Widget',
          custom_map: properties
        });
      }
      
      console.log(`PreQuoteBot Event: ${eventName}`, properties);
    }
    
    // Public API methods
    open() {
      this.openWidget();
    }
    
    close() {
      this.closeWidget();
    }
    
    sendCustomMessage(message) {
      this.addMessage(message, false);
    }
    
    clearHistory() {
      this.state.messageHistory = [];
      this.elements.messages.innerHTML = '';
      this.saveToStorage();
      
      if (this.config.showWelcomeMessage) {
        this.addMessage(this.config.welcomeMessage, false);
      }
    }
    
    updateConfig(newConfig) {
      this.config = { ...this.config, ...newConfig };
      console.log('PreQuoteBot config updated:', this.config);
    }
    
    destroy() {
      if (this.elements.widget) {
        this.elements.widget.remove();
      }
      
      const styles = document.getElementById('prequotebot-styles');
      if (styles) {
        styles.remove();
      }
      
      console.log('PreQuoteBot widget destroyed');
    }
  }
  
  // Auto-initialize if configuration exists
  function autoInit() {
    if (window.PREQUOTEBOT_CONFIG) {
      window.PreQuoteBotWidget = new PreQuoteBotWidget(window.PREQUOTEBOT_CONFIG);
    }
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit);
  } else {
    autoInit();
  }
  
  // Expose class globally
  window.PreQuoteBotWidget = PreQuoteBotWidget;
  
})(window, document);