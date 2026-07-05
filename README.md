# Contractor Intelligence SA - Functional & Technical Documentation

**Contractor Intelligence SA** (built by JERNUAMBO Facilities Service Group) is an AI-powered operating system designed specifically for South African construction and facilities management contractors. 

The core purpose of this application is to solve the most common pain points in the South African contracting industry: missing out on tenders, failing compliance checks, mispricing bids, mismanaging cash flow, and spending hours writing repetitive documentation. By integrating AI agents trained on South African standards (like SABS 1200, COLTO, NEC, GCC, JBCC, and City Power rates), the platform automates heavy lifting, predicts risks before they happen, and helps contractors win more profitable work.

This document details the inputs, processing, and outputs for all 21 modules of the platform.

---

## 1. Command Centre (Dashboard)
- **Purpose:** Your daily operational hub, providing a high-level view of tasks, unread tender alerts, compliance status, and AI assistant feeds.
- **Input Needed:** User session data, compliance statuses, active project metrics, new tender notifications.
- **Input Source/Retrieval:** Fetched from the internal database (e.g., Supabase) on user login.
- **Processing Method:** Aggregation and filtering of data to present immediate actionable items (e.g., "3 compliance certificates expiring soon").
- **Output Released:** A high-level visual dashboard summarizing the most urgent tasks and overall health.

## 2. Executive Intelligence
- **Purpose:** Designed for the CEO/Director to view the company's overall health score, total work in hand, cash position, and tender win rate.
- **Input Needed:** Company-wide financial data, project statuses, win/loss records for tenders.
- **Input Source/Retrieval:** Aggregated from the Financial, Project, and Pipeline modules.
- **Processing Method:** Business logic algorithms calculate health scores and ratios (e.g., win rate percentage). Hardcoded logic maps specific thresholds to strategic recommendations.
- **Output Released:** KPI widgets (Company Health, Work in Hand, Cash Position) and strategic, text-based recommendations.

## 3. Project Command Centre
- **Purpose:** A live operating dashboard for every active project to track progress, costs, and risks.
- **Input Needed:** Project selection, schedule updates, cost inputs, active risk logs.
- **Input Source/Retrieval:** User selection from a dropdown; data pulled from the database for the specific project.
- **Processing Method:** Standard CRUD (Create, Read, Update, Delete) retrieval and data binding to visual components.
- **Output Released:** A project-specific dashboard showing schedule adherence, budget vs. actuals, and active personnel.

## 4. Predictive Intelligence
- **Purpose:** Uses AI to monitor the portfolio and predict forward-looking risks (e.g., cash flow deficits).
- **Input Needed:** Historical financial data, upcoming payment schedules, equipment utilization rates, and labour productivity.
- **Input Source/Retrieval:** Internal database querying across Financial, Equipment, and Labour modules.
- **Processing Method:** Algorithmic forecasting. By comparing outgoing cash flow requirements against expected incoming certificates, the system calculates deficits and assigns a confidence percentage.
- **Output Released:** Predictive alerts with a confidence level (e.g., "95% Confidence: R850k deficit expected in Month 1").

## 5. Tender Alerts
- **Purpose:** A filtered feed of active, available tenders scraped from SA portals (eTenders, CIDB).
- **Input Needed:** User preferences (Province, CIDB Grade, Categories) and raw tender listings.
- **Input Source/Retrieval:** User profile settings; external tender data would ideally be scraped via background API cron jobs from government portals or uploaded manually by admins.
- **Processing Method:** Keyword filtering and matching logic to align raw tender data with the user's specific capabilities.
- **Output Released:** A curated list of relevant tenders with closing dates and brief summaries.

## 6. Tender Intelligence
- **Purpose:** An AI tender dissector that extracts scope, identifies CIDB requirements, highlights red flags, and builds compliance checklists.
- **Input Needed:** A raw tender document (PDF, DOCX, TXT) or pasted text.
- **Input Source/Retrieval:** Direct file upload or text paste by the user in the browser.
- **Processing Method:** The text is extracted and sent to an LLM (Large Language Model like Claude/OpenAI) via API with a highly specific system prompt instructing it to act as a South African QS.
- **Output Released:** A structured JSON response rendered into a UI showing: Scope of works, Risk register, Pricing strategy, and a Mandatory Document Checklist.

## 7. Compliance Intelligence
- **Purpose:** A vault and tracking system for mandatory company documents (CIDB, CSD, CIPC, SARS, COIDA, B-BBEE).
- **Input Needed:** Certificate files, expiry dates, and document types.
- **Input Source/Retrieval:** User manual entry and file upload.
- **Processing Method:** Date comparison logic. The system compares the current date against the expiry dates of uploaded documents.
- **Output Released:** Status indicators (Valid, Expiring Soon, Expired) and proactive UI alerts reminding the user to renew documents.

## 8. Bid Intelligence
- **Purpose:** An AI-powered bid/no-bid scorecard to evaluate if a tender is worth pursuing.
- **Input Needed:** Tender variables (contract value, CIDB requirement, location, duration) and company variables (current CIDB, available plant).
- **Input Source/Retrieval:** Extracted automatically from the Tender Intelligence module or manually input by the user.
- **Processing Method:** The data is passed to an LLM or weighted business logic algorithm that scores the opportunity out of 10 across categories like Profitability, Competition, and Cashflow.
- **Output Released:** A definitive Score out of 100, visual progress bars for each metric, and a text recommendation (e.g., "RECOMMEND BID").

## 9. Procurement Intelligence
- **Purpose:** Automates the buying process by generating RFQs (Request for Quotation) and comparing supplier quotes.
- **Input Needed:** Package name, supplier category, scope/BOQ items, delivery date, and site location.
- **Input Source/Retrieval:** User form input.
- **Processing Method:** Form data is passed into an LLM prompt to generate professional RFQ emails. Quote comparisons are processed via basic array sorting and highlighting algorithms.
- **Output Released:** A formatted, ready-to-send RFQ email text/PDF, and a visual Supplier Quote Comparison table with AI recommendations.

## 10. Estimating & QS
- **Purpose:** A chat interface with specialized AI agents (QS, Tender, Contract, Commercial, CEO) trained on SA rates.
- **Input Needed:** User questions or BOQ line items (e.g., "Rate for MV joint 300mm² City Power?").
- **Input Source/Retrieval:** User text input via the chat interface.
- **Processing Method:** The input, along with a specialized system prompt defining the agent's persona and base knowledge (SABS/COLTO rates), is sent to an LLM API.
- **Output Released:** Conversational text responses providing benchmark rates, measuring advice, and strategic guidance.

## 11. Construction Method Intelligence (Methods)
- **Purpose:** Generates project-specific Method Statements, ITPs, and JHAs from tender documents.
- **Input Needed:** Tender scope of works, BOQ preamble, or specifications.
- **Input Source/Retrieval:** File upload or text paste by the user.
- **Processing Method:** The LLM reads the scope and uses a predefined framework (18 steps for method statements) to generate highly specific, SA-standard compliant documentation.
- **Output Released:** Editable text documents (Method Statements, Quality Control Plans) ready for export to PDF or Word.

## 12. Contract Intelligence
- **Purpose:** Identifies legal risks, notice periods, and compensation events in contracts.
- **Input Needed:** Contract clauses or the full contract document.
- **Input Source/Retrieval:** File upload or text paste by the user.
- **Processing Method:** The LLM scans the text specifically looking for clauses related to time, money, and penalties, referencing its knowledge of NEC/GCC/JBCC/FIDIC standard forms.
- **Output Released:** A categorized list of "Red Flags" (Critical, High, Medium, Low) with explanations of the risk and necessary mitigations.

## 13. Project Pipeline
- **Purpose:** A Kanban CRM for tracking tenders from discovery to close-out.
- **Input Needed:** Tender details (Title, Value, Deadline, Status).
- **Input Source/Retrieval:** Saved directly from the Tender Alerts module or manually added by the user.
- **Processing Method:** Basic CRUD operations. State management handles moving cards between columns.
- **Output Released:** A visual drag-and-drop Kanban board (To Analyse, Pricing, Submitted, Awarded/Lost).

## 14. Equipment Intelligence
- **Purpose:** A fleet tracker monitoring utilization, daily cost, and maintenance.
- **Input Needed:** Equipment lists, ownership status (Owned/Hired), daily costs, and assigned projects.
- **Input Source/Retrieval:** User manual entry.
- **Processing Method:** Mathematical calculation of utilization percentages and cost aggregation. Date logic flags upcoming maintenance.
- **Output Released:** A tabular dashboard highlighting underutilized plant and calculating total monthly fleet costs.

## 15. Labour Intelligence
- **Purpose:** Tracks site crews, daily rates, attendance, and productivity output.
- **Input Needed:** Crew sizes, daily wages, target outputs (e.g., 120m/day), and actual outputs (e.g., 80m/day).
- **Input Source/Retrieval:** Daily manual input by site foremen or QS.
- **Processing Method:** Calculates actual vs. target productivity. Calculates financial loss if targets are missed.
- **Output Released:** A tracker table and warning alerts (e.g., "Productivity risk: Losing R0.36/m in margin on cable team").

## 16. Financial Intelligence
- **Purpose:** Deep cash flow forecasting and retention tracking.
- **Input Needed:** Contract value, programme duration, projected expenses, expected certification schedules.
- **Input Source/Retrieval:** Input by the QS or extracted automatically from the Bid Intelligence module.
- **Processing Method:** Calculates cumulative income vs. cumulative expenditure to find the maximum point of cash flow deficit.
- **Output Released:** A visual month-by-month cash flow track and a definitive "Working Capital Needed" figure.

## 17. Claims Intelligence
- **Purpose:** Tracks compensation events, variations, EOT claims, and notice deadlines.
- **Input Needed:** Event details, contract type (e.g., NEC3), and the date the event occurred.
- **Input Source/Retrieval:** User input.
- **Processing Method:** Hardcoded business rules calculate deadlines. (e.g., If NEC3 is selected, the system calculates 8 weeks from the event date for the CE notification deadline).
- **Output Released:** An active claims tracker with urgency badges and a notice period calculator.

## 18. Knowledge Engine
- **Purpose:** A "ChatGPT" specifically constrained to South African construction law and standards.
- **Input Needed:** User questions (e.g., "What is the CIDB penalty for false declarations?").
- **Input Source/Retrieval:** User text input.
- **Processing Method:** Passed to an LLM with strict instructions to only answer based on SA construction context and decline irrelevant questions.
- **Output Released:** Conversational answers and pre-written templates (e.g., an NEC3 CE notification template).

## 19. Market Intelligence (Rates)
- **Purpose:** A live benchmarking database of construction rates.
- **Input Needed:** Search queries (e.g., "Excavation").
- **Input Source/Retrieval:** User search query; data retrieved from the internal database of rates (SABS, COLTO, City Power).
- **Processing Method:** Database text search and filtering based on category and source dropdowns.
- **Output Released:** A data table showing Low, Mid, and High market rates for the queried items.

## 20. Subscription Plans
- **Purpose:** The commercial storefront for the SaaS platform.
- **Input Needed:** User selection of a plan (Free, Starter, Professional, Enterprise).
- **Input Source/Retrieval:** User click action.
- **Processing Method:** Integration with a payment gateway (e.g., Stripe/Paystack) to process recurring billing.
- **Output Released:** Access control updates unlocking premium features (like the AI QS agents).

## 21. Company Profile
- **Purpose:** Manages company identity, CIDB grades, and brand colors for white-labeling.
- **Input Needed:** Company Name, Registration Number, Director Name, Province, Logo, Brand Colors.
- **Input Source/Retrieval:** User form input.
- **Processing Method:** Saved to the database. These values are dynamically injected into PDF exports (like the Tender Analysis or RFQs).
- **Output Released:** A settings dashboard and branded output documents.
