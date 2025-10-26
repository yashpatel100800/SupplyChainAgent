import React, { useState } from "react";
import ProcessFlow from "./components/ProcessFlow";
import ChatInterface from "./components/ChatInterface";

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<"flow" | "chat">("flow");

  return (
    <div style={{ fontFamily: "Inter, system-ui, sans-serif", background: "#f3f4f6", minHeight: "100vh" }}>
      <header
        style={{
          padding: "1.5rem 2rem",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        }}
      >
        <div style={{ maxWidth: "100%", margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <span style={{ fontSize: "2.5rem" }}>🔗</span>
              <div>
                <h1 style={{ 
                  margin: 0, 
                  fontSize: "1.75rem", 
                  fontWeight: 700,
                  letterSpacing: "-0.5px"
                }}>
                  Supply Chain Agent Dashboard
                </h1>
                <p style={{ 
                  margin: "0.25rem 0 0 0", 
                  fontSize: "0.875rem", 
                  opacity: 0.9,
                  fontWeight: 400
                }}>
                  Real-time monitoring with Fetch.ai Agent Protocol
                </p>
              </div>
            </div>
            
            {/* View Toggle */}
            <div style={{ display: "flex", gap: "0.5rem", background: "rgba(255,255,255,0.2)", padding: "0.25rem", borderRadius: "8px" }}>
              <button
                onClick={() => setActiveView("flow")}
                style={{
                  padding: "0.5rem 1.5rem",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  background: activeView === "flow" ? "white" : "transparent",
                  color: activeView === "flow" ? "#667eea" : "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                📊 Process Flow
              </button>
              <button
                onClick={() => setActiveView("chat")}
                style={{
                  padding: "0.5rem 1.5rem",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  background: activeView === "chat" ? "white" : "transparent",
                  color: activeView === "chat" ? "#667eea" : "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                💬 Chat Interface
              </button>
            </div>
          </div>
        </div>
      </header>
      
      <main style={{ padding: activeView === "chat" ? "2rem" : "0" }}>
        {activeView === "flow" ? (
          <ProcessFlow />
        ) : (
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            <ChatInterface />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
