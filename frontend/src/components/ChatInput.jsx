import React, { useState } from 'react';
import { FaPaperPlane, FaSearchLocation } from 'react-icons/fa';

const ChatInput = ({ onSendMessage, isLoading, isBackendConnected }) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !isLoading && isBackendConnected) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask temperature for any city..."
            disabled={isLoading || !isBackendConnected}
            className="w-full px-6 py-4 bg-gray-800/50 border border-gray-700 
              rounded-2xl text-white placeholder-gray-500 focus:outline-none 
              focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 
              backdrop-blur-xl disabled:opacity-50 transition-all duration-300"
          />
          <FaSearchLocation className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500" />
        </div>
        <button
          type="submit"
          disabled={!message.trim() || isLoading || !isBackendConnected}
          className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 
            text-white rounded-2xl font-medium hover:from-cyan-600 hover:to-blue-700 
            focus:outline-none focus:ring-2 focus:ring-cyan-500/50 
            disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 
            flex items-center gap-3 hover:scale-[1.02] active:scale-[0.98]"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>...</span>
            </>
          ) : (
            <>
              <FaPaperPlane className="w-4 h-4" />
              <span>Ask</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default ChatInput;