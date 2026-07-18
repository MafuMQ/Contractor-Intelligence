# Module 7: AI Compliance Officer

## Overview
The AI Compliance Officer is a comprehensive compliance management module designed to keep contractors always bid-ready. It goes far beyond a simple document vault — it actively monitors, predicts, and prepares every compliance requirement across the entire company: company-level certificates, employees, equipment, and suppliers. The goal is that a contractor should always know, at a glance, whether they are ready to submit a bid for any particular client.

The module has 6 functional tabs:
1. **Readiness**: A visual readiness score ring (0–100%), an AI-generated compliance brief, and a category-by-category compliance score grid.
2. **Tender Match**: Paste any tender's returnable schedule and the AI will compare it against your vault, company details, and workforce to predict administrative disqualification risk.
3. **Timeline**: A chronological view of every compliance expiry — certificates, employee certs, equipment certs, and statutory renewals — sorted by urgency.
4. **People & Plant**: Track employee compliance certifications (ID, first aid, SACPCMP, OHS) and equipment compliance (license discs, service records, SANS certs).
5. **Vault**: The central document store. Store reference numbers, expiry dates and file links for every company document used in bids.
6. **Form Filler™**: Upload or paste tender returnables (MBD/SBD forms, Form of Offer). The AI generates a field-by-field fill guide — "what to write, exactly" — so any team member can complete government forms correctly.

## Backend Interaction Flow (Planned)
The current implementation is UI-complete with static dummy data. When activated:

- **Vault CRUD**: `companies/{COMPANY_ID}/compliance_certificates` — `addDoc`, `getDocs`, `deleteDoc`, `updateDoc`.
- **Employee Compliance**: `companies/{COMPANY_ID}/employees` — store employee cert records per person.
- **Equipment Compliance**: `companies/{COMPANY_ID}/equipment` — cert and service records per item.
- **Tender Match Results**: Ephemeral — sent to Gemini API with the company's vault context, results rendered in-page and not stored.
- **Form Filler Results**: Ephemeral — sent to Gemini API, results rendered in-page.

## Database Schema (Planned)
### `companies/{COMPANY_ID}/compliance_certificates`
| Field | Type | Description |
|---|---|---|
| `cert_name` | string | e.g. "COIDA Letter of Good Standing" |
| `cert_type` | string | Registration / Compliance / Tax / Statutory / Financial / Safety |
| `ref_number` | string (nullable) | Certificate or reference number |
| `expiry_date` | string ISO (nullable) | Expiry date |
| `file_url` | string (nullable) | Firebase Storage download URL |
| `file_path` | string (nullable) | Storage path for deletion |
| `status` | string | 'valid' / 'expiring' / 'missing' / 'expired' |
| `created_at` | string ISO | Upload timestamp |

### `companies/{COMPANY_ID}/employees`
| Field | Type | Description |
|---|---|---|
| `name` | string | Full name |
| `role` | string | Job title |
| `certs` | array | `[{ name, expiry_date, status }]` |

## Storage/Other
- Vault documents will be stored in Firebase Storage under `companies/{COMPANY_ID}/compliance/{cert_id}/{filename}`.
- Tender Match and Form Filler AI calls will go to the **Gemini API** via the existing `VITE_GEMINI_API_KEY` key.

## Future Considerations
- **Auto-expiry detection**: A Cloud Function triggered nightly to scan all cert expiry dates and update `status` fields automatically.
- **Push notifications**: Notify via email or in-app alert when a cert is within 60 days of expiry.
- **RLS**: When multi-tenancy is introduced, `compliance_certificates` should be scoped to `company_id = auth.uid()`.
- **Supplier compliance**: Add a `suppliers` subcollection to track compliance of subcontractors per project.
