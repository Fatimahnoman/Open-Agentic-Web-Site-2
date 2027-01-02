# 🌌 SFlyra Agent Universe — Site 2 (Client Concierge)

> **Built for the Cognizant Open Agentic Web Challenge 2027**  
> A real-time, cross-site **Client Concierge Agent** that discovers live services from **SFlyra Provider Hub (Site 1)**, visualizes agentic routing with a fluid **Neon Ribbon Beam**, and safely submits quote requests through a **Human-in-the-Loop (HITL) Confirmation Gate**.

---

## 🌐 Live Deployments & Links

| Component | URL |
| :--- | :--- |
| **🚀 Site 2 (Client Concierge)** | [https://open-agentic-web-site-2.vercel.app](https://open-agentic-web-site-2.vercel.app) |
| **🏢 Site 1 (Provider Hub)** | [https://open-agentic-web-frontend.vercel.app](https://open-agentic-web-frontend.vercel.app) |
| **⚙️ Backend Provider API** | [https://open-agentic-web-ivory.vercel.app](https://open-agentic-web-ivory.vercel.app) |
| **📄 Site 2 Agent Manifest** | [`/agent-manifest.json`](https://open-agentic-web-site-2.vercel.app/agent-manifest.json) |
| **📄 Site 1 Agent Manifest** | [`/agent-manifest.json`](https://open-agentic-web-frontend.vercel.app/agent-manifest.json) |

---

## ✨ Key Features

- **🪐 Interactive Agent Constellation:** 3D-inspired service orbit displaying all 6 live services fetched from Site 1 (`GET /api/services`).
- **⚡ Real-Time Neon Ribbon Routing:** Smooth multi-segment SVG S-curve beam showing live execution from the **Robot Mascot → Site 1 Provider Hub → Matched Service Node → Active Reasoning Step**.
- **🧠 5-Step Live Agent Reasoning Chain:** Transparent step-by-step trace covering User Prompt, Intent Analysis, Cross-Site GET Request, Site 1 Processing, and Human Confirmation.
- **🛡️ Human-in-the-Loop (HITL) Confirmation Gate:** Read queries execute immediately, while write actions (`POST /api/quotes`) pause at **Step 5** for explicit user approval with an **`Idempotency-Key`**.
- **🔑 BYOK (Bring Your Own Key) + Graceful Fallback:** Supports browser-local LLM keys via **AI Settings (BYOK)** while remaining 100% functional out-of-the-box with built-in deterministic intent routing.
- **📊 Activity Logs & Trust & Safety Panels:** Full visibility into cross-site handshakes, peer policies, and verified tool calls.

---

## 📸 Screenshots

### Live Cross-Site Routing & Command Center
<img width="959" height="447" alt="Screenshot 2027-01-02 113910" src="https://github.com/user-attachments/assets/6208bf2c-a866-4e9b-8939-fbb043379989" />

### ✅ Official Cognizant Validation (`check_partner.mjs` PASS)
<img width="694" height="385" alt="Screenshot 2027-01-02 113956" src="https://github.com/user-attachments/assets/b6fb6020-fd8d-4e1b-9630-79474c34d290" />

---

## ✅ Cognizant `check_partner.mjs` Verification

Verified using the official validator from [`cognizant-ai-labs/agentic-web`](https://github.com/cognizant-ai-labs/agentic-web):

```powershell
node agentic-web/skills/agentify-website/scripts/check_partner.mjs [https://open-agentic-web-frontend.vercel.app/sflyra_labs](https://open-agentic-web-frontend.vercel.app/sflyra_labs) --origin [https://open-agentic-web-site-2.vercel.app](https://open-agentic-web-site-2.vercel.app)
