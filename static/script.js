// ==================== DOM ELEMENTS ==================== //

const chatMessages = document.getElementById('chatMessages');
const commandInput = document.getElementById('commandInput');
const sendBtn = document.getElementById('sendBtn');
const voiceBtn = document.getElementById('voiceBtn');
const voiceStatus = document.getElementById('voiceStatus');
const quickCmds = document.querySelectorAll('.quick-cmd');
const menuBtn = document.getElementById('menuBtn');
const menuDropdown = document.getElementById('menuDropdown');
const clearBtn = document.getElementById('clearBtn');
const settingsBtn = document.getElementById('settingsBtn');
const helpBtn = document.getElementById('helpBtn');

// ==================== STATE MANAGEMENT ==================== //

let isRecording = false;
let isProcessing = false;

// ==================== UTILITY FUNCTIONS ==================== //

function scrollChatToBottom() {
    setTimeout(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 100);
}

function addMessage(text, sender = 'user') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    
    contentDiv.appendChild(paragraph);
    
    const timeSpan = document.createElement('span');
    timeSpan.className = 'message-time';
    const now = new Date();
    timeSpan.textContent = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
    });
    
    messageDiv.appendChild(contentDiv);
    messageDiv.appendChild(timeSpan);
    chatMessages.appendChild(messageDiv);
    
    scrollChatToBottom();
}

function setLoadingState(isLoading) {
    isProcessing = isLoading;
    sendBtn.disabled = isLoading;
    voiceBtn.disabled = isLoading;
    commandInput.disabled = isLoading;
    
    if (isLoading) {
        sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        voiceBtn.classList.add('loading');
    } else {
        sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
        voiceBtn.classList.remove('loading');
    }
}

function showVoiceStatus(message) {
    voiceStatus.textContent = message;
    voiceStatus.style.color = message.includes('Error') ? 'var(--error-color)' : 'var(--text-secondary)';
}

// ==================== SEND COMMAND ==================== //

async function sendCommand(text = null) {
    const command = text || commandInput.value.trim();
    
    if (!command) {
        showVoiceStatus('Please enter a command');
        return;
    }
    
    // Add user message to chat
    addMessage(command, 'user');
    commandInput.value = '';
    
    // Set loading state
    setLoadingState(true);
    showVoiceStatus('Processing...');
    
    try {
        const response = await fetch('/api/command', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ command })
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
            addMessage(data.response, 'alexa');
            showVoiceStatus('✓ Command processed successfully');
        } else {
            addMessage(data.response || 'Could not process command', 'alexa');
            showVoiceStatus('✗ ' + (data.response || 'Error processing command'));
        }
    } catch (error) {
        console.error('Error:', error);
        addMessage('Network error. Please check your connection.', 'alexa');
        showVoiceStatus('✗ Network error');
    } finally {
        setLoadingState(false);
    }
}

// ==================== VOICE INPUT ==================== //

async function startVoiceInput() {
    if (isProcessing) {
        showVoiceStatus('Still processing previous command...');
        return;
    }
    
    voiceBtn.classList.add('recording');
    showVoiceStatus('🎤 Listening...');
    setLoadingState(true);
    
    try {
        const response = await fetch('/api/voice', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
            const command = data.command || 'Voice command processed';
            addMessage(command, 'user');
            addMessage(data.response, 'alexa');
            showVoiceStatus('✓ Voice command processed');
        } else {
            const errorMsg = data.message || 'Could not process voice input';
            showVoiceStatus('✗ ' + errorMsg);
            addMessage(errorMsg, 'alexa');
        }
    } catch (error) {
        console.error('Voice input error:', error);
        const errorMsg = error.message || 'Voice input failed';
        showVoiceStatus('✗ ' + errorMsg);
        addMessage(errorMsg, 'alexa');
    } finally {
        voiceBtn.classList.remove('recording');
        setLoadingState(false);
    }
}

// ==================== EVENT LISTENERS ==================== //

// Send button click
sendBtn.addEventListener('click', () => sendCommand());

// Enter key in input field
commandInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendCommand();
    }
});

// Voice button click
voiceBtn.addEventListener('click', startVoiceInput);

// Quick command buttons
quickCmds.forEach(btn => {
    btn.addEventListener('click', () => {
        const command = btn.getAttribute('data-command');
        commandInput.value = command;
        sendCommand(command);
    });
});

// Menu button
menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    menuDropdown.classList.toggle('show');
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.header-actions') && !e.target.closest('.menu-dropdown')) {
        menuDropdown.classList.remove('show');
    }
});

// Clear chat
clearBtn.addEventListener('click', async () => {
    if (confirm('Are you sure you want to clear all messages?')) {
        try {
            const response = await fetch('/api/messages/clear', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                chatMessages.innerHTML = '';
                addMessage('Chat cleared! How can I help you?', 'alexa');
                menuDropdown.classList.remove('show');
                showVoiceStatus('✓ Chat cleared');
            }
        } catch (error) {
            console.error('Error clearing chat:', error);
            showVoiceStatus('✗ Error clearing chat');
        }
    }
});

// Settings button
settingsBtn.addEventListener('click', () => {
    alert('Settings:\n\n• Voice Speed: Can be changed in app.py\n• Theme: Dark mode active\n• Language: English\n\nMore settings coming soon!');
    menuDropdown.classList.remove('show');
});

// Help button
helpBtn.addEventListener('click', () => {
    alert('ALEXA AI ASSISTANT - HELP\n\n📋 COMMANDS:\n• "play [song]" - Play music\n• "what time is it?" - Get time\n• "who is [name]?" - Wikipedia search\n• "tell me a joke" - Get joke\n• "stop/exit" - Close app\n\n🎤 VOICE INPUT:\nClick the pink button to speak\n\n⌨️ TEXT INPUT:\nType in the input field\n\n⌚ KEYBOARD SHORTCUTS:\n• Alt + V = Voice input\n• Alt + C = Focus input\n• Enter = Send command');
    menuDropdown.classList.remove('show');
});

// ==================== INITIALIZATION ==================== //

document.addEventListener('DOMContentLoaded', () => {
    showVoiceStatus('Ready for commands');
    addMessage('Hello! I\'m your AI Assistant. Try saying "play a song", "what time is it?", or "tell me a joke".', 'alexa');
    commandInput.focus();
});

// ==================== KEYBOARD SHORTCUTS ==================== //

document.addEventListener('keydown', (e) => {
    // Alt + V for voice input
    if (e.altKey && e.key === 'v') {
        e.preventDefault();
        startVoiceInput();
    }
    // Alt + C to focus input
    if (e.altKey && e.key === 'c') {
        e.preventDefault();
        commandInput.focus();
    }
});
