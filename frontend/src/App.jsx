import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, Activity } from 'lucide-react';
import './App.css';
import ChatMessage from './components/ChatMessage';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Initialize Welcome Message
  useEffect(() => {
    const welcomeMsg = {
      sender: 'bot',
      text: 'Hello! I am the Hospital AI Helpline Assistant. How can I help you today? \n\n(Note: I can help with general symptoms, precautions, and medicine guidance. For emergencies, please visit the hospital immediately.)',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([welcomeMsg]);
  }, []);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(scrollToBottom, [messages, isTyping]);

  const handleSend = async (messageText) => {
    if (!messageText.trim()) return;

    // Add user message
    const newUserMsg = {
      sender: 'user',
      text: messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, newUserMsg]);
    setInput('');
    setIsTyping(true);

    try {
      // Send to backend (ensure backend is running on port 5000)
      const response = await axios.post('http://localhost:5000/api/chat', { 
        message: messageText 
      });

      const botMsg = {
        sender: 'bot',
        text: response.data.botResponse,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error("Error communicating with backend:", error);
      const errorMsg = {
        sender: 'bot',
        text: "Sorry, I am having trouble connecting to the server. Please check your backend and API keys.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickButton = (topic) => {
    let predefinedMsg = "";
    if (topic === "Fever") predefinedMsg = "I have a fever. What precautions should I take?";
    if (topic === "Headache") predefinedMsg = "I am experiencing a severe headache. What generic medicine helps?";
    if (topic === "Cold") predefinedMsg = "I have a cold and cough. How can I treat it at home?";
    if (topic === "Emergency") predefinedMsg = "This is an emergency! What should I do?";
    
    handleSend(predefinedMsg);
  };

  return (
    <div className="app-container">
      {/* Navbar Header */}
      <header className="header">
        <div className="header-logo">
          <Activity size={24} />
        </div>
        <div className="header-info">
          <h1>City Hospital AI</h1>
          <p>Online | 24x7 Helpline</p>
        </div>
      </header>

      {/* Main Chat Area */}
      <div className="chat-container">
        {messages.map((msg, index) => (
          <ChatMessage key={index} msg={msg} />
        ))}
        
        {/* Typing Indicator */}
        {isTyping && (
          <div className="message-wrapper bot">
            <div className="message bot">
              <div className="loading-dots">
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
        
        {/* Quick Buttons overlay at bottom of chat */}
        {!isTyping && messages.length < 4 && (
           <div className="quick-buttons">
             <button className="quick-btn" onClick={() => handleQuickButton('Fever')}>🤒 Fever</button>
             <button className="quick-btn" onClick={() => handleQuickButton('Headache')}>🤕 Headache</button>
             <button className="quick-btn" onClick={() => handleQuickButton('Cold')}>🤧 Cold</button>
             <button className="quick-btn" onClick={() => handleQuickButton('Emergency')}>🚑 Emergency</button>
           </div>
        )}
      </div>

      {/* Input Form Box */}
      <div className="input-container">
        <input 
          type="text" 
          placeholder="Type a message..." 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
        />
        <button 
          className="send-btn" 
          onClick={() => handleSend(input)}
          disabled={!input.trim()}
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}

export default App;
