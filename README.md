# 🎤 Alexa AI Assistant - Enhanced Web Application

A modern, responsive voice-powered AI assistant with a beautiful web interface. Built with Flask, Speech Recognition, and responsive design.

## ✨ Features

- **Voice Input**: Real-time speech recognition
- **Text Commands**: Type commands directly with timestamps
- **Message History**: Full conversation history with timestamps
- **Quick Actions**: Pre-made command buttons
- **Chat Interface**: Beautiful conversation display with timestamps
- **Menu Options**: Clear chat, settings, and help
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Theme**: Modern dark UI with smooth animations
- **Multiple Commands**:
  - 🎵 Play music on YouTube
  - ⏰ Get current time
  - 📚 Wikipedia search (who is, what is)
  - 😄 Tell jokes
  - 🎯 And more!

## 🛠️ Installation

### Prerequisites
- Python 3.7+
- pip (Python package manager)
- Microphone (for voice input)
- Internet connection

### Step 1: Install Dependencies

```bash
pip install -r requirements.txt
```

**Note**: On Windows, you may also need to install pyaudio separately:
```bash
pip install pyaudio
```

### Step 2: Run the Application

```bash
python app.py
```

The application will start at `http://localhost:3000`

## 🚀 Usage

### Via Web Interface
1. Open your browser and go to `http://localhost:3000`
2. Use one of three methods:
   - **Voice Button**: Click the pink "Voice Input" button and speak
   - **Type Command**: Type in the input field and press Enter or click Send
   - **Quick Commands**: Click pre-made command buttons
3. **View Message History**: All messages are timestamped and displayed in real-time
4. **Menu Options**: Click the menu button (⋮) to:
   - Clear chat history
   - View settings
   - Get help

### Keyboard Shortcuts
- `Alt + V`: Start voice input
- `Alt + C`: Focus on command input
- `Enter`: Send text command

## 📋 Available Commands

| Command | Example | Description |
|---------|---------|-------------|
| Play Music | "play [song name]" | Play song on YouTube |
| Time | "what time is it?" | Get current time |
| Search | "who is [name]?" | Get Wikipedia info |
| Joke | "tell me a joke" | Get a random joke |
| Stop | "stop" / "exit" | Close application |

## 🗂️ Project Structure

```
alexa/
├── app.py                 # Flask backend & Alexa logic
├── requirements.txt       # Python dependencies
├── templates/
│   └── index.html        # Main web interface
├── static/
│   ├── style.css         # Responsive styling
│   └── script.js         # Frontend interactions
└── README.md             # This file
```

## 🔧 API Endpoints

### GET `/`
Returns the main HTML page

### POST `/api/command`
Process a text command
```json
{
  "command": "play music"
}
```

### POST `/api/voice`
Process voice input from microphone

### GET `/api/status`
Get current Alexa status

### GET `/api/messages`
Get all message history with timestamps

### POST `/api/messages/clear`
Clear entire message history

## 🎨 Customization

### Change Voice
Edit `app.py` line 18:
```python
engine.setProperty('voice', voices[0].id)  # Change to voices[0] for male voice
```

### Adjust Speech Rate
Edit `app.py` line 16:
```python
engine.setProperty('rate', 175)  # Lower = slower, Higher = faster
```

### Change Colors
Edit `static/style.css` CSS variables:
```css
:root {
    --primary-color: #2563eb;
    --accent-color: #ec4899;
    /* ... more colors ... */
}
```

## 📱 Responsive Design

- **Desktop (1200px+)**: Full layout with all features
- **Tablet (768px-1199px)**: Optimized grid layout
- **Mobile (480px-767px)**: Single column layout
- **Small Mobile (<480px)**: Compact design

## 🐛 Troubleshooting

### Microphone not working
- Check system microphone permissions
- Verify microphone is connected and recognized
- Test with: `python -c "import pyaudio; print(pyaudio.PyAudio().get_device_count())"`

### "Network error" message
- Check internet connection
- Verify API endpoints are accessible

### Speech not recognized
- Speak clearly and closer to microphone
- Check ambient noise is not too high
- Adjust `listener.energy_threshold` in `app.py`

### Port already in use
```bash
# Change port in app.py last line or run with different port
python app.py --port 5001
```

## 🔐 Security Notes

- Application runs on `localhost` by default (change host in `app.py` if needed)
- No data is stored on the server
- Voice commands are processed in real-time only

## 📚 Dependencies

- **Flask**: Web framework
- **SpeechRecognition**: Audio to text conversion
- **pyttsx3**: Text to speech
- **pywhatkit**: YouTube functionality
- **wikipedia**: Information retrieval
- **pyjokes**: Joke generation

## 🚀 Future Enhancements

- [ ] Add weather information
- [ ] Integration with smart home devices
- [ ] User preference settings (voice speed, theme, etc)
- [ ] Command history/logging
- [ ] Custom wake word
- [ ] Multi-language support
- [ ] Database for persistent conversation storage
- [ ] Message export (PDF, JSON)
- [ ] User profiles with preferences
- [ ] Advanced natural language processing

## 📝 License

This project is free to use and modify.

## 🤝 Support

For issues or suggestions, check the error messages in the console and ensure all dependencies are properly installed.

---

**Enjoy your AI Assistant!** 🎉
