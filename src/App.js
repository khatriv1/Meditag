import React, { useState, useCallback, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import PatientForm from "./components/PatientForm";
import QRScanner from "./components/QRScanner";
import AudioInput from "./components/AudioInput";
import ChatBot from "./components/ChatBot";
import PatientView from "./components/PatientView";

const TABS = [
  { id: "form", label: "Patient Form" },
  { id: "scanner", label: "QR Scanner" },
  { id: "chat", label: "AI Chat" },
  { id: "voice", label: "Voice Input" },
];

const App = () => {
  const [activeTab, setActiveTab] = useState("form");
  const [formPrefill, setFormPrefill] = useState(null);
  const [chatInitialMessage, setChatInitialMessage] = useState("");
  const [directPatientId, setDirectPatientId] = useState(null);

  useEffect(() => {
    const match = window.location.pathname.match(/^\/patient\/(.+)$/);
    if (match) {
      setDirectPatientId(match[1]);
    }
  }, []);

  const handleFillForm = useCallback((text) => {
    setFormPrefill({ name: text });
    setActiveTab("form");
  }, []);

  const handleSendToChat = useCallback((text) => {
    setChatInitialMessage(text);
    setActiveTab("chat");
  }, []);

  if (directPatientId) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="container mx-auto p-6 flex-1">
          <div className="bg-white shadow-md rounded-lg p-6">
            <PatientView
              patientId={directPatientId}
              onBack={() => {
                setDirectPatientId(null);
                window.history.pushState({}, "", "/");
              }}
            />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="container mx-auto p-6 flex-1">
        <nav className="flex border-b border-gray-200 mb-6">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                activeTab === tab.id
                  ? "border-accent text-accent"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="bg-white shadow-md rounded-lg p-6">
          {activeTab === "form" && <PatientForm prefill={formPrefill} />}
          {activeTab === "scanner" && <QRScanner />}
          {activeTab === "chat" && <ChatBot initialMessage={chatInitialMessage} />}
          {activeTab === "voice" && (
            <AudioInput onFillForm={handleFillForm} onSendToChat={handleSendToChat} />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default App;
