# 🛡️ AI Shield - Complete Project & Integration Documentation (Hinglish Edition)

Yeh documentation **AI Shield: Smart Border Security & Document Screening System** ke Frontend aur Backend integration, bug fixes, aur working flow ko aasan Hinglish bhasha me explain karti hai.

---

## 📌 1. Project Overview (Ye System Kya Karta Hai?)

AI Shield ek automated AI-driven system hai jo immigration & border checkpoints par fake documents (Passport, Visa, ID Cards) aur identity fraud ko detect karta hai.

### Do Main Components:
1. **Backend (FastAPI + AI Models + Cloud PostgreSQL Database)**:
   - Port: `http://127.0.0.1:8000`
   - OCR se text aur MRZ lines (Machine Readable Zone) nikalta hai.
   - Tampering, font anomalies, aur UV/Microprint forgery check karta hai.
   - InsightFace se passport photo aur passenger ki live selfie ka face match score nikalta hai.
   - **PostgreSQL Database** (`passports` aur `visas` tables) me live cross-verification query karta hai ki record officially exist karta hai ya blacklisted/fake hai.
2. **Frontend (React + TypeScript + Vite + Tailwind CSS)**:
   - Port: `http://localhost:3000`
   - Officer-friendly interactive dashboard jisme drag-and-drop file uploaders, live camera capture, real-time database validation badges, risk score meters aur verification checklists hain.

---

## 🔒 2. User Ki Strict Requirements & Kya Preserve Kiya Gaya?

Aapne clearly instruct kiya tha ki kuch khas components bilkul remove nahi hone chahiye:

| Component / Page | Status | Description (Kaam Kya Karta Hai?) |
| :--- | :--- | :--- |
| **Settings Page (`/settings`)** | ✅ **100% Intact** | Theme toggle (Light/Dark/System), OCR sensitivity sliders, alert notifications, security audit logs, aur system backup/reset. |
| **Alerts Page (`/alerts`)** | ✅ **100% Intact** | High/Medium/Low priority security alert cards, biometric mismatch flags, dismiss aur resolve buttons. |
| **Analytics Page (`/analytics`)** | ✅ **100% Intact** | Recharts interactive charts: daily screening volume, document breakdown, risk score distribution, aur approval ratio. |
| **Help & About Page (`/about`)** | ✅ **100% Intact** | Complete user guide, step-by-step FAQ, system specifications, aur officer support info. |
| **Visa & Passport Upload Buttons** | ✅ **100% Intact & Improved** | Dono cards (Passport card aur Visa card) with file browse and live webcam capture. Pehle dono dalna mandatory tha, ab chahe sirf Passport ho, sirf Visa ho, ya dono—sab smoothly chalega! |
| **Theme System (Light/Dark)** | ✅ **100% Intact** | `App.tsx` aur `Settings.tsx` ka Dark, Light (`ai-theme-light`), aur System auto-theme detection fully active hai. |

---

## 🛠️ 3. Major Bugs Jo The & Kaise Solve Kiye Gaye

Pehle wale frontend me kuch critical flaws the jinki wajah se backend fail ho raha tha:

### ❌ Bug 1: 422 Unprocessable Entity on Upload
- **Problem**: Frontend backend ko `primary_file` aur `secondary_file` ke naam se data bhej raha tha. Lekin FastAPI ka `/api/upload` endpoint required parameter me `file: UploadFile = File(...)` mangta hai. Is wajah se har upload par `422 Error` aa jata tha.
- **Solution**: `src/context/ScreeningContext.tsx` me FormData ko correctly map kiya:
  - Primary document -> `file` (sath me backward compatibility ke liye `primary_file` bhi rakha).
  - Secondary document -> `linked_document` (aur `secondary_file`).
  - Selfie capture -> `selfie`.

### ❌ Bug 2: Rigid Forced Dual Upload Requirement
- **Problem**: Pehle agar officer sirf Passport ya sirf Visa upload karta tha, to UI screening start karne se mana kar deta tha ya crash ho jata tha.
- **Solution**: Ab user **Passport Only**, **Visa Only**, ya **Both Linked Documents** me se koi bhi combination screen kar sakta hai bina kisi error ke.

### ❌ Bug 3: Placeholder Database Status ("Not Implemented")
- **Problem**: Verification card me "Global Database Lookup: Not Implemented" likha hua tha, jabki backend me Cloud PostgreSQL database connect ho chuka tha.
- **Solution**: Live **National Database Registry Cross-Verification Card** banaya jo backend ke `database_verification` object se real-time match status (Holder Name, Document Match, Expiry Check, Blacklist Status) display karta hai.

### ❌ Bug 4: TypeScript Compilation Errors
- **Problem**: `OcrExtraction.tsx` me `maskAadhaar` function crash ho raha tha kyunki extracted aadhaar data `string | boolean | null` ho sakta tha.
- **Solution**: Type safety check `typeof val === 'string'` lagaya. Ab `tsc --noEmit` **0 errors** ke sath pass hota hai.

### ❌ Bug 5: Node v24 Windows Build Compatibility
- **Problem**: Windows par Node 24 ke sath Rollup native DLL aur Tailwind Oxide WASI mismatch ki wajah se `npm run build` crash ho raha tha. Sath hi Redux aur Redux-Thunk ke `package.json` me export resolution missing tha.
- **Solution**: `@rollup/wasm-node` fallback patch lagaya, Tailwind Oxide WASI wrapper lagaya, aur Redux/Redux-Thunk ke package export paths theek kiye. Ab production bundle `dist/` 17.7 seconds me cleanly build ho jata hai.

---

## 📡 4. Backend API Endpoints & Data Flow

Backend FastAPI server `http://127.0.0.1:8000` par run karta hai:

| Endpoint | Method | Body / Params | Kaam & Response |
| :--- | :--- | :--- | :--- |
| `/api/upload` | **POST** | `file` (req), `linked_document`, `selfie` | Main screening pipeline: OCR extract karta hai, face match nikalta hai, risk score deta hai, aur PostgreSQL database me check karta hai. |
| `/api/health` | **GET** | None | Backend aur AI models ki health return karta hai. |
| `/api/db/health` | **GET** | None | PostgreSQL database connection status aur latency batata hai. |
| `/api/verify-visa` | **POST** | JSON `{ visa_number, passport_number }` | Visa table me direct validity aur passport link check karta hai. |
| `/api/db/passport/{no}` | **GET** | Passport number in URL | Government database se citizen record fetch karta hai. |

---

## 🚀 5. How to Run the Project (Step-by-Step)

### Terminal 1: Backend Run Karein
```powershell
cd e:\SIH_PROJECT\BACKEND
python -m uvicorn main:app --reload
```
*Backend API URL: `http://127.0.0.1:8000`*  
*Swagger Documentation: `http://127.0.0.1:8000/docs`*

### Terminal 2: Frontend Run Karein
```powershell
cd e:\DOWNLOADS\movies\SIH_FRONTEND-frontend-light-theme
npm run dev
```
*Frontend URL: `http://localhost:3000`*

---

## 🧪 6. Testing Flow (Kaise Check Karein)
1. Browser me `http://localhost:3000` open karein.
2. Login ya Get Started par click karein.
3. **Screening Page** par jayein:
   - Passport upload karein (ya camera se photo lein).
   - Chahein to sath me Visa bhi upload karein.
   - Optional: Passenger ki selfie capture karein.
4. **Start Screening** par click karein.
5. System stepwise dikhayega:
   - **OCR Extraction**: MRZ, Name, DOB, Expiry extract hoga.
   - **Tampering Detection**: Document visual inspection & anomaly score.
   - **Biometric Face Match**: Passport photo vs Selfie comparison.
   - **National Database Registry**: PostgreSQL database cross-verification (Match/Mismatch).
   - **Final Result**: Overall Risk Score (0-100) and Recommendation (VERIFIED / REVIEW / REJECT).

---

## 📄 7. PDF Documentation Files
Aapke dono folders me professional PDF documentation generate kar di gayi hai:
- Frontend: `e:\DOWNLOADS\movies\SIH_FRONTEND-frontend-light-theme\PROJECT_DOCUMENTATION_HINGLISH.pdf`
- Backend: `e:\SIH_PROJECT\BACKEND\PROJECT_DOCUMENTATION_HINGLISH.pdf`
