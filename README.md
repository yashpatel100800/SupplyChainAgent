# Fetch.ai Supply Chain Simulation — Project Plan

## Overview
Build a simulated **manufacturing digital twin** that combines a frontend production simulator with backend **Fetch.ai agents** (Warehouse → Buyer → Negotiation → Supplier → Logistics → Tracking → Finance).

---

## Deliverables
- WarehouseAgent (detects low stock → sends PurchaseRequest)
- Buyer, Negotiation, Supplier agents (negotiate and confirm orders)
- Logistics, Tracking, Finance agents (basic workflows)
- Backend Coordinator (REST + WebSocket bridge)
- React frontend (production simulator + dashboard)
- Dev tooling: Docker, CI, seeded DB, k8s manifests
- Deployment: agents on Agentverse or k8s
- Documentation & demo

---

## MVP
- Frontend simulates production that consumes inventory
- WarehouseAgent detects low stock and triggers BuyerAgent
- BuyerAgent requests quotes; SupplierAgents respond
- NegotiationAgent picks one; Warehouse updated and UI reflects it

## Tech Stack
- Agents: Python 3.11 + uAgents
- API: FastAPI
- DB: SQLite/PostgreSQL
- Frontend: React + TypeScript + Tailwind


[WarehouseAgent] detects low inventory (auto trigger)
        │
        ▼
[BuyerAgent] creates purchase request → sends to NegotiationAgent
        │
        ▼
[NegotiationAgent] requests quotes from multiple SupplierAgents
        │
        ▼
[SupplierAgents] respond with QuoteResponse messages
        │
        ▼
[NegotiationAgent] compares bids (with LLM or logic)
        │
        ▼
[BuyerAgent] confirms best offer and instructs LogisticsAgent
        │
        ▼
[LogisticsAgent] creates shipment and updates TrackingAgent
        │
        ▼
[TrackingAgent] sends shipment status updates → WarehouseAgent
        │
        ▼
[WarehouseAgent] confirms receipt
        │
        ▼
[FinanceAgent] validates and releases payment
        │
        ▼
[UI/Dashboard] updates live event feed and status visualization
