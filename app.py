from flask import Flask, render_template, request, jsonify
import speech_recognition as sr
import pyttsx3
import pywhatkit
import datetime
import wikipedia
import pyjokes
import threading
import os
import json

app = Flask(__name__)

# ================== INITIAL SETUP ================== #

listener = sr.Recognizer()
listener.energy_threshold = 300
listener.pause_threshold = 0.6

engine = pyttsx3.init()
engine.setProperty('rate', 175)
engine.setProperty('volume', 1.0)

voices = engine.getProperty('voices')
engine.setProperty('voice', voices[1].id if len(voices) > 1 else voices[0].id)

# Global state
alexa_status = "ready"
last_response = ""
message_history = []
MAX_MESSAGES = 100

# ================== FUNCTIONS ================== #

def engine_talk(text):
    """Speak text using text-to-speech"""
    global last_response
    last_response = text
    print(f"Alexa: {text}")
    engine.say(text)
    engine.runAndWait()

def add_message(text, sender='user'):
    """Add message to history"""
    global message_history
    message = {
        'text': text,
        'sender': sender,
        'timestamp': datetime.datetime.now().strftime('%H:%M:%S')
    }
    message_history.append(message)
    
    # Keep only last MAX_MESSAGES
    if len(message_history) > MAX_MESSAGES:
        message_history.pop(0)
    
    return message

def process_command(command):
    """Process voice command and return response"""
    global last_response
    
    if not command:
        return {"status": "error", "message": "No command received", "response": ""}
    
    # Remove 'alexa' wake word
    if 'alexa' in command.lower():
        command = command.replace('alexa', '').strip()
    
    try:
        # PLAY MUSIC
        if command.lower().startswith('play'):
            song = command.replace('play', '').strip()
            response = f'Playing {song}'
            engine_talk(response)
            pywhatkit.playonyt(song)
            return {"status": "success", "response": response, "action": "play"}
        
        # GET TIME
        elif 'time' in command.lower():
            time = datetime.datetime.now().strftime('%I:%M %p')
            response = f'The time is {time}'
            engine_talk(response)
            return {"status": "success", "response": response, "action": "time"}
        
        # WIKIPEDIA SEARCH
        elif command.lower().startswith('who is') or command.lower().startswith('what is'):
            query = command.replace('who is', '').replace('what is', '').strip()
            try:
                info = wikipedia.summary(query, sentences=1)
                engine_talk(info)
                return {"status": "success", "response": info, "action": "search"}
            except wikipedia.exceptions.DisambiguationError:
                response = "Please be more specific"
                engine_talk(response)
                return {"status": "error", "response": response}
            except:
                response = "I couldn't find information"
                engine_talk(response)
                return {"status": "error", "response": response}
        
        # JOKE
        elif 'joke' in command.lower():
            joke = pyjokes.get_joke()
            engine_talk(joke)
            return {"status": "success", "response": joke, "action": "joke"}
        
        # STOP/EXIT
        elif any(word in command.lower() for word in ['stop', 'exit', 'quit']):
            response = "Goodbye Ajay"
            engine_talk(response)
            return {"status": "success", "response": response, "action": "exit"}
        
        else:
            response = "Sorry, I didn't understand. Try: play [song], what time, who is [person], joke"
            engine_talk(response)
            return {"status": "error", "response": response}
    
    except Exception as e:
        error_msg = f"Error processing command: {str(e)}"
        return {"status": "error", "response": error_msg}

# ================== ROUTES ================== #

@app.route('/')
def index():
    """Render main page"""
    return render_template('index.html')

@app.route('/api/command', methods=['POST'])
def handle_command():
    """Handle text command from frontend"""
    data = request.get_json()
    command = data.get('command', '').strip()
    
    if not command:
        return jsonify({"status": "error", "message": "Empty command"}), 400
    
    result = process_command(command)
    return jsonify(result)

@app.route('/api/voice', methods=['POST'])
def handle_voice():
    """Handle voice input from frontend"""
    try:
        with sr.Microphone() as source:
            listener.adjust_for_ambient_noise(source, duration=0.3)
            audio = listener.listen(source, timeout=5, phrase_time_limit=5)
            command = listener.recognize_google(audio).lower()
            
            result = process_command(command)
            result['command'] = command
            return jsonify(result)
    
    except sr.WaitTimeoutError:
        return jsonify({"status": "error", "message": "No speech detected"}), 400
    except sr.UnknownValueError:
        return jsonify({"status": "error", "message": "Could not understand audio"}), 400
    except sr.RequestError:
        return jsonify({"status": "error", "message": "Network error - check your connection"}), 500
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/status', methods=['GET'])
def get_status():
    """Get Alexa status"""
    return jsonify({"status": "ready", "last_response": last_response})

@app.route('/api/messages', methods=['GET'])
def get_messages():
    """Get message history"""
    return jsonify({"messages": message_history})

@app.route('/api/messages/clear', methods=['POST'])
def clear_messages():
    """Clear message history"""
    global message_history
    message_history = []
    return jsonify({"status": "success", "message": "Message history cleared"})

# ================== ERROR HANDLERS ================== #

@app.errorhandler(404)
def not_found(error):
    return jsonify({"status": "error", "message": "Endpoint not found"}), 404

@app.errorhandler(500)
def server_error(error):
    return jsonify({"status": "error", "message": "Server error"}), 500

# ================== MAIN ================== #

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=3000)
