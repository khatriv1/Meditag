import React, { useState, useEffect, useRef } from "react";

const AudioInput = ({ onFillForm, onSendToChat }) => {
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if ("webkitSpeechRecognition" in window) {
      const recognition = new window.webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onresult = (event) => {
        const result = event.results[0][0].transcript;
        setTranscript((prev) => (prev ? prev + " " + result : result));
        setIsListening(false);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
    } else {
      setSupported(false);
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleFillForm = () => {
    if (onFillForm && transcript.trim()) {
      onFillForm(transcript.trim());
    }
  };

  const handleSendToChat = () => {
    if (onSendToChat && transcript.trim()) {
      onSendToChat(transcript.trim());
      setTranscript("");
    }
  };

  if (!supported) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md text-sm text-yellow-800">
        Speech recognition is not supported in this browser. Please use Chrome or Edge.
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Voice Input</h2>
      <p className="text-sm text-gray-600 mb-3">
        Use your voice to describe symptoms for the chatbot, or dictate patient information to
        auto-fill the form.
      </p>

      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={toggleListening}
          className={`px-5 py-2 rounded-md font-medium transition-colors ${
            isListening
              ? "bg-red-500 text-white hover:bg-red-600 animate-pulse"
              : "bg-accent text-white hover:bg-blue-700"
          }`}
        >
          {isListening ? "Stop Listening" : "Start Listening"}
        </button>

        {transcript && (
          <button
            onClick={() => setTranscript("")}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Clear
          </button>
        )}
      </div>

      {transcript && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Transcript:</label>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={3}
            className="w-full p-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />

          <div className="flex gap-2 mt-2">
            {onFillForm && (
              <button
                onClick={handleFillForm}
                className="bg-green-600 text-white px-4 py-2 rounded-md text-sm hover:bg-green-700 transition-colors"
              >
                Fill Patient Form
              </button>
            )}
            {onSendToChat && (
              <button
                onClick={handleSendToChat}
                className="bg-accent text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700 transition-colors"
              >
                Send to Chatbot
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AudioInput;
