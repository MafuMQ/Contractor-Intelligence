# Scraper Target: EasyTenders

**URL**: `https://easytenders.co.za/tenders`

The target portal uses standard HTTP GET query parameters to filter active tenders.

## Valid URL Query Parameters

### Provinces (`province=`)
- `all` (All Regions)
- `gauteng`
- `western-cape`
- `kwazulu-natal`
- `mpumalanga`
- `eastern-cape`
- `northern-cape`
- `limpopo`
- `north-west`
- `free-state`

### Industries (`industry=`)
- `any` (All Categories)
- `advisory-and-consulting-services`
- `civil` (Civil Engineering & Infrastructure)
- `cleaning-and-facility-management`
- `construction-and-skilled-trades`
- `digital-marketing-and-media-strategies`
- `electrical-systems-and-automation`
- `engineering-consulting`
- `financial-legal-and-banking`
- `healthcare-and-medical-services`
- `hospitality-and-travel-services`
- `human-resources-and-training`
- `manufacturing-and-production`
- `materials-supply-and-services`
- `mechanical-plant-and-equipment`
- `real-estate-auctions-and-general-services`
- `security-systems-and-fire-safety-solutions`
- `technology-and-telecommunications`

### Status (`status=`)
- `open-tenders`
- `closed-tenders`
- `all-tenders`

---

## HTML Structure: Listing Page

The listing page renders tenders inside a `<div class="tender-listing">` container.
Each tender is a `<div class="card w-100 mb-3 tender">` containing a single `<a>` link.

### Extractable Fields from Listing Cards

| Field | CSS Selector / Location | Example |
|---|---|---|
| **Detail URL** | `a[href]` inside `.card.tender` | `https://easytenders.co.za/tenders/rfp-023-2025-pretoria-access-control-system-maintenance` |
| **EasyTenders ID** | `a[data-id]` | `228699` |
| **Company Name** | `.font-weight-bold.text-primary` | `Tshwane Economic Development Agency (TEDA)` |
| **Title / Description** | `.text-dark.font-size-14` | `Appointment of two experienced service providers to execute...` |
| **Closing Date** | `.closing-date` | `Closing Thursday, 23 Jul 2026 12:00PM` |
| **Tender Number** | `.font-weight-bold.font-size-13` in the side column | `RFP 023/2025` |
| **Province Badge** | `.badge-pill.badge-info` | `Gauteng` |

### Pagination
Pages are navigated via `?page=N` appended to the filter URL.

---

## HTML Structure: Individual Tender Detail Page

URL Pattern: `https://easytenders.co.za/tenders/<slug>`

### Key Sections

**1. Header Metadata** (`<h1>` and badges):
- Tender Number: `<h1 class="display-4" data-id="228699">Tender: RFP 023/2025</h1>`
- Province Badge: `<span class="badge-pill badge-info">Gauteng</span>`
- Industry Badge: `<span class="badge-pill badge-warning">Civil Engineering & Infrastructure</span>`
- Published date / Views: `.tender-meta-info`

**2. Details Tab** (`#details-{id}`):
Contains a block of `<strong>` labels followed by values, separated by `<br>`:
- Request for Proposal: RFP code
- Department: Issuing entity
- Bid Description: Full text description
- Place where goods, works or services are required: Location
- Opening Date
- Closing Date (with time)
- Modified Date
- Enquiries/Contact Person (name, email, tel)
- Briefing Session (Yes/No, Compulsory?, Date/Venue)
- Special Conditions

**3. Documents Tab** (`#docs-{id}`):
Contains a `<div class="list-group list-group-flush">` with `<a>` links to documents.

Each document link has:
- `href`: Direct PDF/document URL, e.g. `https://documents.easytenders.co.za/public/tenders/2026/07/228699/tasez_rfp-provision-of-access-control-systems-maintenance-boomgatesturnstiles-and-spikes-003.pdf`
- `data-title`: Human-readable filename
- File size: Inside `<span class="badge badge-light">1.1 MB</span>`
- Document type badge: e.g. `Request for quotation`

**4. Source Tab** (`#source-{id}`):
Contains a link to the original source (e.g. eTenders gov.za).

**5. Company Sidebar**:
- Company name: `<h5 class="card-title">Tshwane Economic Development Agency (TEDA)</h5>`
- Company logo image
- Link to company page

---

## Scraper Strategy

### Phase 1: Listing Scrape (Triggered by "Refresh" button)
1. Build URL from user preferences (province, industry, status=open-tenders).
2. Fetch the listing page HTML.
3. Use `cheerio` to parse each `.card.tender` and extract:
   - `detail_url` (href of the `<a>`)
   - `easytenders_id` (data-id)
   - `company` (text of `.text-primary`)
   - `title` (text of `.text-dark.font-size-14`)
   - `closing_date_text` (text of `.closing-date`)
   - `tender_number` (text of the side column `.font-weight-bold.font-size-13`)
   - `province` (text of `.badge-info`)
4. Upsert into `tender_alerts` table (keyed on `easytenders_id` to prevent duplicates).

### Phase 2: Detail Enrichment (On-demand when user clicks a tender)
1. Fetch the individual tender detail page.
2. Parse the Details tab to extract structured fields (RFP code, department, location, dates, contact, briefing, special conditions).
3. Parse the Documents tab to extract an array of `{ name, url, size }` objects.
4. Store document URLs as metadata only — **documents are NOT downloaded** during scraping. They are downloaded on-demand when the user clicks "Download" in the UI.

---

## Target Architecture

The scraping logic will be built as an isolated service in a `/scraper` directory at the project root.
- It will expose an HTTP endpoint via Express (port 3001).
- The frontend will call this endpoint when the user clicks "Refresh Alerts".
- The scraper will NOT run on a cron schedule — it is purely manual/on-demand for now.
- Documents are **never** pre-downloaded. Only their URLs are stored. Downloads happen in the browser when the user explicitly requests them.
