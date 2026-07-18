### 🔗 Module Dependencies Map

**Aggregator / Downstream Modules:**
*   **1. Command Centre (Dashboard):** Depends on *AI Compliance Officer* (status), *Project Command Centre* (active metrics), and *Tender Alerts* (unread notifications).
*   **2. Executive Intelligence:** Depends on *Financial Intelligence*, *Project Command Centre*, and *Project Pipeline* for company-wide health scores and win rates.
*   **4. Predictive Intelligence:** Depends on *Financial Intelligence*, *Equipment Intelligence*, and *Labour Intelligence* for historical data and utilization rates to forecast risks.
*   **8. Bid Intelligence:** Depends on *Tender Intelligence* (for extracted tender variables) and *Company Profile* (for the company's current CIDB grade and available plant).
*   **14. Project Pipeline:** Depends on *Tender Alerts* (tenders are saved from the alerts feed directly into the pipeline CRM).
*   **17. Financial Intelligence:** Can depend on *Bid Intelligence* (automatically extracting contract value and duration).
*   **5. Tender Alerts:** Depends on *Company Profile* (User preferences, Province, CIDB grade) to filter the incoming feed.

**Foundational / Standalone Modules (No internal dependencies):**
*   **6. Tender Intelligence:** Requires only a document upload.
*   **7. AI Compliance Officer:** Requires only certificate uploads.
*   **12. BOQ Conversion:** Requires only a BOQ document upload.
*   **15. Equipment Intelligence:** Manual data entry.
*   **16. Labour Intelligence:** Manual data entry.
*   **22. Company Profile:** Manual data entry (The bedrock for personalized filters).
*   **10, 11, 13, 18, 19, 20:** All conversational or standalone LLM/Search features.

---

### 🚀 Current Development Plan

**Phase 1: Foundation (COMPLETED ✅)**
1. **The Core Shell & Dashboard:** Set up the overarching web app layout, sidebar, routing, and dynamic dashboard shell.
2. **Module 22 (Company Profile):** Established the user's identity, CIDB grades, and branding in Supabase.
3. **Module 7 (AI Compliance Officer):** Built a standalone document vault to track statutory certificates and expiry dates using Supabase Storage.

**Phase 2: Tender Pipeline & AI (CURRENT)**
4. **Module 6 (Tender Intelligence):** (COMPLETED ✅) Built the document analysis engine to extract scope, CIDB requirements, and red flags from raw tender PDFs using AI.
5. **Module 14 (Project Pipeline):** (COMPLETED ✅) Created the Kanban CRM board, decoupled CRM tracking from raw data, and built a unified `tenders` database model.
6. **Module 5 (Tender Alerts):** (IN PROGRESS) Built the frontend feed UI and user preference structures. Next: Develop an isolated background scraping service to fetch active tenders from various portals.

**Phase 3: New Modules (UI COMPLETE — Backend Pending)**
7. **Module 7 (AI Compliance Officer):** (UI COMPLETE ✅) Full 6-tab compliance hub — Readiness score ring, AI brief, Tender Match engine, Expiry Timeline, People & Plant tracker, Document Vault, and Form Filler™. All panels and dummy data in place. Backend wiring (Gemini AI calls, Firestore employee/equipment subcollections) pending.
8. **Module 12 (BOQ Conversion Intelligence™):** (UI COMPLETE ✅) Full 2-step flow — PDF/text upload, 3 conversion mode selector (Preserve Layout / Clean BOQ / Audit Mode), dummy extraction results table with confidence/status color coding, review flags panel, and XLSX download button. Backend wiring (Gemini AI extraction, SheetJS XLSX generation) pending.

---

### 💡 Reflections & Technical Debt

*   **Module 7 (AI Compliance Officer):** We temporarily turned off the "valid/checkmark" UI status indicators on compliance certificates. We need to reflect on this later and design a proper background cron job or automated expiry logic to dynamically calculate if a certificate is Valid, Expiring Soon, or Expired, rather than relying on a static status text string.

*   **Module 6 (Tender Intelligence):** We need to develop a RAG system specifically for construction based information, and tender based information to extract relevant information from tender documents and create a knowledge base for future use. The AI now uses its base mode for very specific information, but it can be more accurate with a RAG system.

*   **Module 14 (Project Pipeline):** User should be able to jump to the tender intel analysis from the project pipeline.