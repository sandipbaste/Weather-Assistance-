import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ChatInput from './components/ChatInput';
import { 
  FaThermometerHalf, 
  FaSun, 
  FaCloud, 
  FaCloudRain, 
  FaSnowflake,
  FaWind,
  FaTint,
  FaCity,
  FaCompass,
  FaBolt
} from 'react-icons/fa';

const API_URL = 'http://localhost:8000';


const getTempColor = (temp) => {
  if (temp <= 0) return 'from-blue-400 to-cyan-300';
  if (temp <= 10) return 'from-blue-300 to-teal-300';
  if (temp <= 20) return 'from-green-300 to-emerald-300';
  if (temp <= 30) return 'from-yellow-300 to-orange-300';
  return 'from-red-300 to-pink-400';
};


const getTempIcon = (temp) => {
  if (temp <= 0) return <FaSnowflake className="w-8 h-8" />;
  if (temp <= 10) return <FaCloud className="w-8 h-8" />;
  if (temp <= 20) return <FaTint className="w-8 h-8" />;
  if (temp <= 30) return <FaSun className="w-8 h-8" />;
  return <FaBolt className="w-8 h-8" />;
};


const getTempDescription = (temp) => {
  if (temp <= 0) return 'Freezing';
  if (temp <= 10) return 'Cold';
  if (temp <= 20) return 'Cool';
  if (temp <= 25) return 'Pleasant';
  if (temp <= 30) return 'Warm';
  if (temp <= 35) return 'Hot';
  return 'Extreme Heat';
};

function App() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isBackendConnected, setIsBackendConnected] = useState(true);
  const [currentTemperature, setCurrentTemperature] = useState(null);
  const [currentCity, setCurrentCity] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    checkBackendConnection();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const checkBackendConnection = async () => {
    try {
      await axios.get(`${API_URL}/health`, { timeout: 3000 });
      setIsBackendConnected(true);
    } catch {
      setIsBackendConnected(false);
    }
  };

  const parseTemperature = (text) => {
    const match = text.match(/(\d+)\s*°C/);
    return match ? parseInt(match[1]) : null;
  };

  const parseCity = (text) => {
    const match = text.match(/([A-Za-z\s]+):/);
    return match ? match[1].trim() : 'Unknown';
  };

  const sendMessage = async (text) => {
    if (!text.trim() || isLoading) return;

    const userMessage = {
      text,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_URL}/query`, {
        message: text,
      }, {
        timeout: 15000
      });

      const responseText = response.data.response;
      const temp = parseTemperature(responseText);
      const city = parseCity(responseText);

      if (temp !== null) {
        setCurrentTemperature(temp);
        setCurrentCity(city);
      }

      const botMessage = {
        text: responseText,
        sender: 'bot',
        timestamp: new Date(),
        temperature: temp,
        city: city
      };

      setMessages((prev) => [...prev, botMessage]);
      
    } catch (error) {
      const errorMessage = {
        text: 'Connection error. Check backend.',
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      setIsBackendConnected(false);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setCurrentTemperature(null);
    setCurrentCity('');
  };

  const sampleCities = ['Pune', 'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'London', 'Tokyo', 'New York'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-800">
      
      <div className="max-w-6xl mx-auto p-4">
        
      
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 shadow-2xl">
                <FaThermometerHalf className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-300 to-pink-300 bg-clip-text text-transparent">
                  Weather Assistant
                </h1>
                <p className="text-gray-300 text-sm">Minimalist °C Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`px-4 py-2 rounded-full ${isBackendConnected ? 'bg-green-900/30 text-green-300' : 'bg-red-900/30 text-red-300'}`}>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isBackendConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                  <span className="text-sm font-medium">{isBackendConnected ? 'Live' : 'Offline'}</span>
                </div>
              </div>
              <button
                onClick={clearChat}
                className="px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-300 backdrop-blur-sm"
              >
                Clear
              </button>
            </div>
          </div>
        </header>

        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
         
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-3xl p-8 backdrop-blur-xl border border-gray-700/50 shadow-2xl">
              
             
              {currentTemperature ? (
                <div className="flex flex-col items-center justify-center min-h-[400px]">
                  <div className={`w-64 h-64 rounded-full flex items-center justify-center 
                    bg-gradient-to-br ${getTempColor(currentTemperature)} 
                    shadow-[0_0_60px_rgba(255,255,255,0.1)] animate-pulse-slow`}>
                    <div className="w-56 h-56 rounded-full bg-gray-900/90 flex flex-col items-center justify-center">
                      <div className="text-gray-300 mb-2">{currentCity}</div>
                      <div className="text-7xl font-bold text-white">
                        {currentTemperature}°C
                      </div>
                      <div className="text-gray-400 mt-4 text-lg">
                        {getTempDescription(currentTemperature)}
                      </div>
                      <div className="mt-6 text-gray-300">
                        {getTempIcon(currentTemperature)}
                      </div>
                    </div>
                  </div>
                  
                  
                  <div className="mt-12 w-full max-w-md">
                    <div className="flex justify-between text-gray-400 text-sm mb-2">
                      <span>0°C</span>
                      <span>10°C</span>
                      <span>20°C</span>
                      <span>30°C</span>
                      <span>40°C</span>
                    </div>
                    <div className="h-3 rounded-full bg-gradient-to-r from-blue-400 via-green-400 via-yellow-400 via-orange-400 to-red-500" />
                  </div>
                </div>
              ) : (
               
                <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-400">
                  <div className="w-64 h-64 rounded-full border-4 border-dashed border-gray-700 flex items-center justify-center mb-8">
                    <FaCompass className="w-20 h-20 opacity-50" />
                  </div>
                  <p className="text-xl">Ask about any city's temperature</p>
                  <p className="text-sm mt-2">Get instant °C readings</p>
                </div>
              )}
            </div>
          </div>

         
          <div className="space-y-6">
            
            <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl p-6 backdrop-blur-xl border border-gray-700/50">
              <h3 className="text-gray-300 font-medium mb-4 flex items-center gap-2">
                <FaCity className="w-4 h-4" /> Quick Cities
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {sampleCities.map((city) => (
                  <button
                    key={city}
                    onClick={() => sendMessage(`temperature in ${city}`)}
                    disabled={isLoading}
                    className="px-4 py-3 text-sm bg-white/5 hover:bg-white/10 border border-gray-700 
                      rounded-xl transition-all duration-300 text-gray-300 hover:text-white 
                      disabled:opacity-30 backdrop-blur-sm hover:scale-[1.02]"
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

        
            <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl p-6 
              backdrop-blur-xl border border-gray-700/50 h-[400px] flex flex-col">
              
              <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                {messages.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <FaWind className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No queries yet</p>
                    <p className="text-sm mt-2">Start by asking about a city</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] rounded-2xl p-4 ${
                        msg.sender === 'user' 
                          ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30' 
                          : msg.temperature 
                            ? `bg-gradient-to-r ${getTempColor(msg.temperature)}/20 border ${getTempColor(msg.temperature).replace('from-', 'border-').split(' ')[0]}/30`
                            : 'bg-gray-800/30 border-gray-700'
                      } backdrop-blur-sm`}>
                        <div className="flex items-center gap-3">
                          {msg.sender === 'bot' && msg.temperature && (
                            <div className={`p-2 rounded-lg ${getTempColor(msg.temperature)}/30`}>
                              {getTempIcon(msg.temperature)}
                            </div>
                          )}
                          <div>
                            <p className="text-white">{msg.text}</p>
                            <p className="text-xs text-gray-400 mt-2">
                              {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              
              <div className="mt-6">
                <ChatInput 
                  onSendMessage={sendMessage} 
                  isLoading={isLoading}
                  isBackendConnected={isBackendConnected}
                />
              </div>
            </div>
          </div>
        </div>

        
        <footer className="mt-8 pt-6 border-t border-gray-800/50">
          <div className="flex items-center justify-between text-gray-500 text-sm">
            <div className="flex items-center gap-4">
              <span>Gemini 2.5 Flash</span>
              <span className="w-1 h-1 bg-gray-600 rounded-full" />
              <span>Temperature Only</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-pink-400 rounded-full animate-pulse" />
              <span>Minimalist UI</span>
            </div>
          </div>
        </footer>
      </div>


      {isLoading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            <p className="mt-4 text-white">Getting temperature...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;