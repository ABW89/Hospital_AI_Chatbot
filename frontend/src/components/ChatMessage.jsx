const ChatMessage = ({ msg }) => {
  const isUser = msg.sender === 'user';
  
  return (
    <div className={`message-wrapper ${isUser ? 'user' : 'bot'}`}>
      <div className={`message ${isUser ? 'user' : 'bot'}`}>
        <div className="message-text">{msg.text}</div>
        <span className="message-time">{msg.time}</span>
      </div>
    </div>
  );
};

export default ChatMessage;
