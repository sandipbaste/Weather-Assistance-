import React from 'react';
import { FaUser, FaRobot, FaCloudSun } from 'react-icons/fa';

const MessageList = ({ messages }) => {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-primary-100 to-cyan-100 mb-6">
            <FaCloudSun className="w-10 h-10 text-primary-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-3">
            Welcome to Weather Assistant
          </h3>
          <p className="text-gray-600 max-w-md mx-auto mb-8">
            Ask me about weather in any city worldwide! I can help you get current weather conditions, temperature, humidity, and more.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50 rounded-full">
            <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-primary-700">AI Assistant Ready</span>
          </div>
        </div>
      ) : (
        messages.map((message, index) => (
          <div
            key={index}
            className={`flex items-start gap-3 ${
              message.sender === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                message.sender === 'user'
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-500'
              }`}
            >
              {message.sender === 'user' ? (
                <FaUser className="w-4 h-4 text-white" />
              ) : (
                <FaRobot className="w-4 h-4 text-white" />
              )}
            </div>
            <div
              className={`${
                message.sender === 'user' ? 'user-message' : 'bot-message'
              }`}
            >
              <div className="whitespace-pre-wrap text-sm md:text-base">
                {message.text}
              </div>
              <div
                className={`text-xs mt-2 ${
                  message.sender === 'user'
                    ? 'text-primary-100'
                    : 'text-gray-500'
                }`}
              >
                {new Date(message.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default MessageList;