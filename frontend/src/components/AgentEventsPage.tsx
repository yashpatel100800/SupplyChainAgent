import React, { useEffect, useState } from "react";

interface AgentEvent {
  source?: string;
  event_type?: string;
  message?: string;
  timestamp?: string;
  data?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

interface AgentGroup {
  [agentId: string]: AgentEvent[];
}

// Agent metadata with colors and icons
const agentMetadata: Record<string, { icon: string; color: string; bgColor: string; name: string }> = {
  BuyerAgent: { icon: "🛒", color: "#3b82f6", bgColor: "#dbeafe", name: "Buyer" },
  WarehouseAgent: { icon: "🏭", color: "#8b5cf6", bgColor: "#ede9fe", name: "Warehouse" },
  NegotiationAgent: { icon: "🤝", color: "#ec4899", bgColor: "#fce7f3", name: "Negotiation" },
  LogisticsAgent: { icon: "🚚", color: "#f59e0b", bgColor: "#fef3c7", name: "Logistics" },
  FinanceAgent: { icon: "💰", color: "#10b981", bgColor: "#d1fae5", name: "Finance" },
  TrackingAgent: { icon: "📦", color: "#06b6d4", bgColor: "#cffafe", name: "Tracking" },
};

// Event type styling
const getEventTypeStyle = (eventType: string): { icon: string; color: string } => {
  if (eventType.includes("error") || eventType.includes("failed")) {
    return { icon: "❌", color: "#ef4444" };
  } else if (eventType.includes("success") || eventType.includes("completed") || eventType.includes("delivered")) {
    return { icon: "✅", color: "#10b981" };
  } else if (eventType.includes("warning") || eventType.includes("pending")) {
    return { icon: "⚠️", color: "#f59e0b" };
  } else if (eventType.includes("initiated") || eventType.includes("started")) {
    return { icon: "🚀", color: "#3b82f6" };
  } else if (eventType.includes("received") || eventType.includes("quote")) {
    return { icon: "📨", color: "#8b5cf6" };
  } else if (eventType.includes("payment")) {
    return { icon: "💳", color: "#10b981" };
  } else if (eventType.includes("shipment") || eventType.includes("tracking")) {
    return { icon: "🚢", color: "#06b6d4" };
  }
  return { icon: "📌", color: "#6b7280" };
};

const AgentEventsPage: React.FC = () => {
  const [agents, setAgents] = useState<AgentGroup>({});
  const [connected, setConnected] = useState(false);
  const [totalEvents, setTotalEvents] = useState(0);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8000/ws");

    ws.onopen = () => {
      setConnected(true);
      console.log("✅ Connected to WebSocket");
    };

    ws.onmessage = (message) => {
      try {
        const data = JSON.parse(message.data) as AgentEvent;
        console.log(data);
        const agentId = data.source || "UnknownAgent";

        setAgents((prev) => {
          const updated = {
            ...prev,
            [agentId]: [data, ...(prev[agentId] || [])].slice(0, 50), // Keep last 50 events per agent
          };
          console.log("Updated agents:", updated);
          return updated;
        });

        setTotalEvents((prev) => prev + 1);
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

  return (
    <div style={{ maxWidth: "1600px", margin: "0 auto" }}>
      {/* Header Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        <div
          style={{
            background: "white",
            borderRadius: "12px",
            padding: "1.5rem",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            borderLeft: `4px solid ${connected ? "#22c55e" : "#ef4444"}`,
          }}
        >
          <div style={{ fontSize: "0.875rem", color: "#6b7280", marginBottom: "0.5rem" }}>
            Connection Status
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span
              style={{
                display: "inline-block",
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: connected ? "#22c55e" : "#ef4444",
                animation: connected ? "pulse 2s infinite" : "none",
              }}
            />
            <span style={{ fontSize: "1.25rem", fontWeight: 600, color: "#1f2937" }}>
              {connected ? "Connected" : "Disconnected"}
            </span>
          </div>
        </div>

        <div
          style={{
            background: "white",
            borderRadius: "12px",
            padding: "1.5rem",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            borderLeft: "4px solid #3b82f6",
          }}
        >
          <div style={{ fontSize: "0.875rem", color: "#6b7280", marginBottom: "0.5rem" }}>
            Active Agents
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 600, color: "#1f2937" }}>
            {Object.keys(agents).length}
          </div>
        </div>

        <div
          style={{
            background: "white",
            borderRadius: "12px",
            padding: "1.5rem",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            borderLeft: "4px solid #8b5cf6",
          }}
        >
          <div style={{ fontSize: "0.875rem", color: "#6b7280", marginBottom: "0.5rem" }}>
            Total Events
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 600, color: "#1f2937" }}>
            {totalEvents}
          </div>
        </div>
      </div>

      {/* Agent Cards */}
      {Object.keys(agents).length === 0 ? (
        <div
          style={{
            background: "white",
            borderRadius: "12px",
            padding: "3rem",
            textAlign: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          }}
        >
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📡</div>
          <p style={{ color: "#6b7280", fontSize: "1.125rem" }}>
            Waiting for agent activity...
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {Object.entries(agents).map(([agentId, events]) => {
            const metadata = agentMetadata[agentId] || {
              icon: "🤖",
              color: "#6b7280",
              bgColor: "#f3f4f6",
              name: agentId,
            };

            return (
              <div
                key={agentId}
                style={{
                  background: "white",
                  borderRadius: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  overflow: "hidden",
                  transition: "transform 0.2s, box-shadow 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.15)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                }}
              >
                {/* Agent Header */}
                <div
                  style={{
                    background: `linear-gradient(135deg, ${metadata.color} 0%, ${metadata.color}dd 100%)`,
                    padding: "1rem 1.25rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                  }}
                >
                  <span style={{ fontSize: "1.75rem" }}>{metadata.icon}</span>
                  <div style={{ flex: 1 }}>
                    <h3
                      style={{
                        fontSize: "1.125rem",
                        fontWeight: 600,
                        color: "white",
                        margin: 0,
                      }}
                    >
                      {metadata.name}
                    </h3>
                    <div style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.9)" }}>
                      {events.length} event{events.length !== 1 ? "s" : ""}
                    </div>
                  </div>
                </div>

                {/* Events List */}
                <div
                  style={{
                    maxHeight: "500px",
                    overflowY: "auto",
                    padding: "1rem",
                  }}
                >
                  {events.map((event, i) => {
                    const eventStyle = getEventTypeStyle(event.event_type || "");
                    
                    return (
                      <div
                        key={i}
                        style={{
                          background: "#f9fafb",
                          borderRadius: "8px",
                          padding: "0.875rem",
                          marginBottom: "0.75rem",
                          borderLeft: `3px solid ${eventStyle.color}`,
                          transition: "background 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#f3f4f6";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "#f9fafb";
                        }}
                      >
                        {/* Event Type */}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            marginBottom: "0.5rem",
                          }}
                        >
                          <span>{eventStyle.icon}</span>
                          <span
                            style={{
                              fontSize: "0.875rem",
                              fontWeight: 600,
                              color: eventStyle.color,
                              textTransform: "uppercase",
                              letterSpacing: "0.5px",
                            }}
                          >
                            {event.event_type?.replace(/_/g, " ")}
                          </span>
                        </div>

                        {/* Message */}
                        {event.message && (
                          <div
                            style={{
                              fontSize: "0.875rem",
                              color: "#374151",
                              lineHeight: "1.5",
                              marginBottom: "0.5rem",
                            }}
                          >
                            {event.message}
                          </div>
                        )}

                        {/* Additional Data */}
                        {event.data && Object.keys(event.data).length > 0 && (
                          <details style={{ marginTop: "0.5rem" }}>
                            <summary
                              style={{
                                fontSize: "0.75rem",
                                color: "#6b7280",
                                cursor: "pointer",
                                userSelect: "none",
                              }}
                            >
                              View Details
                            </summary>
                            <div
                              style={{
                                marginTop: "0.5rem",
                                padding: "0.5rem",
                                background: "white",
                                borderRadius: "4px",
                                fontSize: "0.75rem",
                                color: "#374151",
                                maxHeight: "150px",
                                overflowY: "auto",
                              }}
                            >
                              <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                                {JSON.stringify(event.data, null, 2)}
                              </pre>
                            </div>
                          </details>
                        )}

                        {/* Timestamp */}
                        <div
                          style={{
                            fontSize: "0.7rem",
                            color: "#9ca3af",
                            marginTop: "0.5rem",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.25rem",
                          }}
                        >
                          <span>🕐</span>
                          {event.timestamp
                            ? new Date(event.timestamp).toLocaleString()
                            : new Date().toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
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

export default AgentEventsPage;
