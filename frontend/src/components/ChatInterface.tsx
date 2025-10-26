import React, { useState, useEffect, useRef } from "react";

interface ChatMessage {
  id: string;
  message: string;
  sender: "user" | "agent";
  agent_name?: string;
  timestamp: Date;
  type?: string;
}

interface ChatInterfaceProps {
  onSendMessage?: (message: string) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onSendMessage }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      message: "👋 Welcome! I'm your Supply Chain Assistant. You can ask me to:\n\n• Order items (e.g., 'buy 100 laptops')\n• Check inventory status\n• Track shipments\n• View agent status\n\nType 'help' for more commands.",
      sender: "agent",
      agent_name: "ChatAgent",
      timestamp: new Date(),
      type: "welcome"
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Connect to WebSocket for receiving agent responses
    const websocket = new WebSocket("ws://localhost:8000/ws");

    websocket.onopen = () => {
      setIsConnected(true);
      console.log("✅ Chat connected to WebSocket");
    };

    websocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        // Filter for chat-related events
        if (data.source === "ChatAgent" && 
            (data.event_type === "chat_response" || 
             data.event_type === "chat_purchase_initiated" ||
             data.event_type === "agent_response_received")) {
          
          const newMessage: ChatMessage = {
            id: Date.now().toString(),
            message: data.message,
            sender: "agent",
            agent_name: data.source,
            timestamp: new Date(data.timestamp || new Date()),
            type: data.data?.type
          };
          
          setMessages((prev) => [...prev, newMessage]);
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

    websocket.onclose = () => {
      setIsConnected(false);
      console.log("❌ Chat WebSocket disconnected");
    };

    return () => {
      websocket.close();
    };
  }, []);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      message: inputValue,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);

    // Send to chat agent via HTTP (you'll need to add this endpoint)
    try {
      const response = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: inputValue,
          sender: "user",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          message: "❌ Error sending message. Please check if the chat agent is running.",
          sender: "agent",
          agent_name: "System",
          timestamp: new Date(),
          type: "error"
        }
      ]);
    }

    if (onSendMessage) {
      onSendMessage(inputValue);
    }

    setInputValue("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickCommands = [
    { label: "Check Inventory", command: "check inventory status" },
    { label: "Buy 100 Laptops", command: "buy 100 laptops" },
    { label: "Track Shipments", command: "track all shipments" },
    { label: "Agent Status", command: "show agent status" },
  ];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "calc(100vh - 140px)",
        background: "white",
        borderRadius: "16px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "1rem 1.5rem",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "1.5rem" }}>💬</span>
          <div>
            <h3 style={{ margin: 0, fontSize: "1.125rem", fontWeight: 600 }}>
              Supply Chain Assistant
            </h3>
            <p style={{ margin: 0, fontSize: "0.75rem", opacity: 0.9 }}>
              Powered by Fetch.ai Agent Protocol
            </p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: isConnected ? "#22c55e" : "#ef4444",
              display: "inline-block",
            }}
          />
          <span style={{ fontSize: "0.75rem" }}>
            {isConnected ? "Connected" : "Disconnected"}
          </span>
        </div>
      </div>

      {/* Quick Commands */}
      <div
        style={{
          padding: "1rem 1.5rem",
          background: "#f9fafb",
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap",
          }}
        >
          {quickCommands.map((cmd, index) => (
            <button
              key={index}
              onClick={() => setInputValue(cmd.command)}
              style={{
                padding: "0.4rem 0.75rem",
                fontSize: "0.75rem",
                background: "white",
                border: "1px solid #d1d5db",
                borderRadius: "6px",
                cursor: "pointer",
                transition: "all 0.2s",
                color: "#374151",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#667eea";
                e.currentTarget.style.color = "white";
                e.currentTarget.style.borderColor = "#667eea";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "white";
                e.currentTarget.style.color = "#374151";
                e.currentTarget.style.borderColor = "#d1d5db";
              }}
            >
              {cmd.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "1.5rem",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: "flex",
              justifyContent: msg.sender === "user" ? "flex-end" : "flex-start",
            }}
          >
            <div
              style={{
                maxWidth: "70%",
                padding: "0.875rem 1rem",
                borderRadius: "12px",
                background:
                  msg.sender === "user"
                    ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                    : "#f3f4f6",
                color: msg.sender === "user" ? "white" : "#1f2937",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              }}
            >
              {msg.sender === "agent" && msg.agent_name && (
                <div
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    marginBottom: "0.25rem",
                    color: "#667eea",
                  }}
                >
                  {msg.agent_name}
                </div>
              )}
              <div
                style={{
                  fontSize: "0.875rem",
                  lineHeight: "1.5",
                  whiteSpace: "pre-wrap",
                }}
              >
                {msg.message}
              </div>
              <div
                style={{
                  fontSize: "0.7rem",
                  marginTop: "0.5rem",
                  opacity: 0.7,
                }}
              >
                {msg.timestamp.toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div
        style={{
          padding: "1rem 1.5rem",
          background: "#f9fafb",
          borderTop: "1px solid #e5e7eb",
        }}
      >
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message or command..."
            style={{
              flex: 1,
              padding: "0.75rem 1rem",
              fontSize: "0.875rem",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              outline: "none",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#667eea";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#d1d5db";
            }}
          />
          <button
            onClick={handleSend}
            style={{
              padding: "0.75rem 1.5rem",
              fontSize: "0.875rem",
              fontWeight: 600,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              transition: "transform 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            Send 📤
          </button>
        </div>
      </div>

      <style>
        {`
          ::-webkit-scrollbar {
            width: 8px;
          }
          
          ::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 4px;
          }
          
          ::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 4px;
          }
          
          ::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
          }
        `}
      </style>
    </div>
  );
};

export default ChatInterface;
