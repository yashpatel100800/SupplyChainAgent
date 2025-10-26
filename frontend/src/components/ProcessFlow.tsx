import React, { useEffect, useState } from "react";

interface AgentEvent {
  source?: string;
  event_type?: string;
  message?: string;
  timestamp?: string;
  data?: any;
}

interface ProcessStep {
  id: string;
  name: string;
  icon: string;
  color: string;
  status: "idle" | "active" | "completed" | "error";
  events: AgentEvent[];
  position: number;
}

const ProcessFlow: React.FC = () => {
  const [connected, setConnected] = useState(false);
  const [allEvents, setAllEvents] = useState<AgentEvent[]>([]);
  
  const [steps, setSteps] = useState<ProcessStep[]>([
    { id: "WarehouseAgent", name: "Warehouse", icon: "🏭", color: "#8b5cf6", status: "idle", events: [], position: 0 },
    { id: "BuyerAgent", name: "Buyer", icon: "🛒", color: "#3b82f6", status: "idle", events: [], position: 1 },
    { id: "NegotiationAgent", name: "Negotiation", icon: "🤝", color: "#ec4899", status: "idle", events: [], position: 2 },
    { id: "FinanceAgent", name: "Finance", icon: "💰", color: "#10b981", status: "idle", events: [], position: 3 },
    { id: "LogisticsAgent", name: "Logistics", icon: "🚚", color: "#f59e0b", status: "idle", events: [], position: 4 },
    { id: "TrackingAgent", name: "Tracking", icon: "📦", color: "#06b6d4", status: "idle", events: [], position: 5 },
  ]);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8000/ws");

    ws.onopen = () => {
      setConnected(true);
      console.log("✅ Connected to WebSocket");
    };

    ws.onmessage = (message) => {
      try {
        const event = JSON.parse(message.data) as AgentEvent;
        
        setAllEvents((prev) => [event, ...prev].slice(0, 100));
        
        setSteps((prevSteps) =>
          prevSteps.map((step) => {
            if (step.id === event.source) {
              const newEvents = [event, ...step.events].slice(0, 10);
              let status: "idle" | "active" | "completed" | "error" = "active";
              
              if (event.event_type?.includes("error") || event.event_type?.includes("failed")) {
                status = "error";
              } else if (event.event_type?.includes("completed") || event.event_type?.includes("delivered")) {
                status = "completed";
              }
              
              return { ...step, events: newEvents, status };
            }
            return step;
          })
        );
      } catch {
        console.warn("Received non-JSON message:", message.data);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      console.log("❌ WebSocket disconnected");
    };

    return () => ws.close();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "#3b82f6";
      case "completed": return "#10b981";
      case "error": return "#ef4444";
      default: return "#9ca3af";
    }
  };

  return (
    <div style={{ width: "100%", padding: "2rem", background: "#f9fafb", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 600, color: "#1f2937" }}>
            Supply Chain Process Flow
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: connected ? "#22c55e" : "#ef4444",
                display: "inline-block",
              }}
            />
            <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>
              {connected ? "Live" : "Disconnected"}
            </span>
          </div>
        </div>
      </div>

      {/* Process Flow Visualization */}
      <div style={{ 
        background: "white", 
        borderRadius: "16px", 
        padding: "3rem 2rem",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        marginBottom: "2rem"
      }}>
        <div style={{ position: "relative" }}>
          {/* Process Steps */}
          <div style={{ 
            display: "flex", 
            justifyContent: "space-between",
            alignItems: "flex-start",
            position: "relative",
            paddingBottom: "2rem"
          }}>
            {steps.map((step, index) => (
              <div key={step.id} style={{ 
                flex: 1, 
                display: "flex", 
                flexDirection: "column", 
                alignItems: "center",
                position: "relative"
              }}>
                {/* Connecting Line */}
                {index < steps.length - 1 && (
                  <div style={{
                    position: "absolute",
                    top: "50px",
                    left: "50%",
                    width: "100%",
                    height: "4px",
                    background: step.status !== "idle" ? step.color : "#e5e7eb",
                    zIndex: 0,
                    transition: "background 0.3s"
                  }}>
                    {/* Animated pulse for active */}
                    {step.status === "active" && (
                      <div style={{
                        position: "absolute",
                        width: "20px",
                        height: "20px",
                        borderRadius: "50%",
                        background: step.color,
                        top: "-8px",
                        right: "-10px",
                        animation: "pulse 1.5s infinite",
                        boxShadow: `0 0 10px ${step.color}`
                      }} />
                    )}
                  </div>
                )}
                
                {/* Checkpoint Circle */}
                <div style={{
                  width: "100px",
                  height: "100px",
                  borderRadius: "50%",
                  background: `linear-gradient(135deg, ${step.color} 0%, ${step.color}dd 100%)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "2.5rem",
                  boxShadow: step.status !== "idle" 
                    ? `0 8px 24px ${step.color}44` 
                    : "0 4px 12px rgba(0,0,0,0.1)",
                  border: `4px solid ${getStatusColor(step.status)}`,
                  position: "relative",
                  zIndex: 1,
                  transition: "all 0.3s",
                  cursor: "pointer",
                  transform: step.status === "active" ? "scale(1.1)" : "scale(1)"
                }}>
                  {step.icon}
                  
                  {/* Status Indicator */}
                  {step.status !== "idle" && (
                    <div style={{
                      position: "absolute",
                      bottom: "-5px",
                      right: "-5px",
                      width: "30px",
                      height: "30px",
                      borderRadius: "50%",
                      background: getStatusColor(step.status),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.875rem",
                      border: "3px solid white"
                    }}>
                      {step.status === "active" && "⚡"}
                      {step.status === "completed" && "✓"}
                      {step.status === "error" && "!"}
                    </div>
                  )}
                </div>
                
                {/* Step Name */}
                <div style={{
                  marginTop: "1rem",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  color: "#1f2937",
                  textAlign: "center"
                }}>
                  {step.name}
                </div>
                
                {/* Event Count Badge */}
                {step.events.length > 0 && (
                  <div style={{
                    marginTop: "0.5rem",
                    padding: "0.25rem 0.75rem",
                    borderRadius: "12px",
                    background: step.color,
                    color: "white",
                    fontSize: "0.75rem",
                    fontWeight: 600
                  }}>
                    {step.events.length} events
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Event Stream */}
      <div style={{
        background: "white",
        borderRadius: "16px",
        padding: "1.5rem",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
      }}>
        <h3 style={{ 
          margin: "0 0 1rem 0", 
          fontSize: "1.125rem", 
          fontWeight: 600, 
          color: "#1f2937",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem"
        }}>
          📊 Live Event Stream
        </h3>
        
        <div style={{
          maxHeight: "400px",
          overflowY: "auto",
          background: "#f9fafb",
          borderRadius: "8px",
          padding: "1rem"
        }}>
          {allEvents.length === 0 ? (
            <div style={{ textAlign: "center", padding: "2rem", color: "#6b7280" }}>
              Waiting for events...
            </div>
          ) : (
            allEvents.map((event, index) => {
              const step = steps.find(s => s.id === event.source);
              return (
                <div
                  key={index}
                  style={{
                    background: "white",
                    borderRadius: "8px",
                    padding: "1rem",
                    marginBottom: "0.75rem",
                    borderLeft: `4px solid ${step?.color || "#9ca3af"}`,
                    boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                    <span style={{ fontSize: "1.25rem" }}>{step?.icon || "🤖"}</span>
                    <span style={{ 
                      fontSize: "0.875rem", 
                      fontWeight: 600, 
                      color: step?.color || "#6b7280" 
                    }}>
                      {step?.name || event.source}
                    </span>
                    <span style={{ 
                      fontSize: "0.75rem", 
                      color: "#6b7280",
                      marginLeft: "auto"
                    }}>
                      {event.timestamp 
                        ? new Date(event.timestamp).toLocaleTimeString()
                        : new Date().toLocaleTimeString()}
                    </span>
                  </div>
                  
                  <div style={{
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: "#1f2937",
                    marginBottom: "0.25rem",
                    textTransform: "capitalize"
                  }}>
                    {event.event_type?.replace(/_/g, " ")}
                  </div>
                  
                  {event.message && (
                    <div style={{
                      fontSize: "0.8rem",
                      color: "#4b5563",
                      lineHeight: "1.5"
                    }}>
                      {event.message}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <style>
        {`
          @keyframes pulse {
            0%, 100% {
              transform: scale(1);
              opacity: 1;
            }
            50% {
              transform: scale(1.2);
              opacity: 0.7;
            }
          }
          
          ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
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

export default ProcessFlow;