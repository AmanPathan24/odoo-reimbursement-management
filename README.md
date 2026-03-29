# ReimburseFlow API

**ReimburseFlow API** is an enterprise-grade Expense and Reimbursement Management backend designed to systematically handle, analyze, and synchronize employee expenses.

Built with Node.js, Express, and PostgreSQL, the system is designed symmetrically for multi-tenant environments, bringing native OCR receipt parsing, sophisticated custom dynamic approval workflows, and immediate bidirectional ERP synchronization via Odoo XML-RPC.

## 🚀 Key Features

* **Multi-Tenant Architecture**: Robust `company_id` isolation ensures data privacy and allows scaling across multiple distinct organizational entities.
* **Role-Based Access Control (RBAC)**: Secure user hierarchies distinguishing `admin`, `manager`, and `employee` operational limits.
* **Smart OCR Integration**: Natively utilizes `Tesseract.js` to process uploaded receipt images, instantly extracting text and autonomously highlighting the maximum financial amount via regex bounding, eliminating manual entry.
* **Dynamic Approval Workflows**: 
  - Hierarchical routing where expenses intelligently route first to Direct Managers or fall into rule matrices.
  - Multi-step approval chains enforcing minimal thresholds, mandatory role participation, and sequencing.
  - Granular Audit Trails recording every progression or rejection inside natively linked histories.
* **Odoo ERP Synchronization**: Powered by `odoo-xmlrpc`, fully approved expenses alongside their native receipt attachments (`ir.attachment`) instantly map directly to Odoo's `hr.expense` structurally mirroring your backend ERP without human intervention. (A mock sync system is also included for development).

## 🛠 Tech Stack

* **Backend**: Node.js, Express.js
* **Database**: PostgreSQL (`pg` node client with raw SQL queries)
* **Authentication**: JSON Web Tokens (JWT) & `bcryptjs`
* **File Processing**: `multer` for standard uploads, `Path`/`fs` for systematic bound management.
* **Optical Character Recognition (OCR)**: `Tesseract.js` (including native `.traineddata` hosting)
* **ERP Integration**: `odoo-xmlrpc`

## 📂 Project Structure

```text
server/
├── db/                   # PostgreSQL connection pool & raw SQL structural migrations
│   ├── migrations/       # SQL tables, rules, and schema initializations
│   ├── index.js          # Direct DB pooling client
│   └── migrate.js        # Automated migration runner
├── middleware/           # System-wide Express middleware (auth, error-handling)
├── modules/              # Distinct logical system boundaries
│   ├── auth/             # Login, Registration, JWT issuing
│   ├── expenses/         # Core flow: Draft -> Submit -> Pending -> Approved/Rejected
│   ├── ocr/              # Async visual Tesseract execution engine
│   ├── odoo/             # External ERP connection pooling & HR sync logic
│   ├── settings/         # Company configurations, Roles, Approval Matrices
│   └── users/            # Employee lifecycle, Manager assignment
├── uploads/              # Local static boundaries for Multi-Part uploads
├── index.js              # Entry point linking routing and starting server
└── package.json          # Dependency bounds
```

## ⚙️ Requirements & Installation

1. **Prerequisites**: 
   - Node.js (v18+ recommended)
   - PostgreSQL (v14+ recommended)
   - Odoo ERP (Optional: You can simulate it via native MOCK variables)

2. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd odoo-reimbursement-management/server
   ```

3. **Install Dependencies**:
   ```bash
   npm install
   ```

4. **Environment Configuration**:
   Create a `.env` file in the `server` directory.
   ```env
   # Server Boundary
   PORT=3000
   
   # Database Native Link
   DATABASE_URL=postgresql://user:password@localhost:5432/reimburse_flow_dev
   
   # Security
   JWT_SECRET=your_super_secret_key_here
   
   # Odoo XML-RPC Sync Bindings
   ODOO_URL=http://localhost:8069
   ODOO_PORT=8069
   ODOO_DB=odoo
   ODOO_USERNAME=admin
   ODOO_PASSWORD=admin
   MOCK_ODOO=true # Set to 'false' to enable organic Odoo connectivity
   ```

5. **Start the Server**:
   The engine automatically attempts to run pending DB migrations logically upon startup.
   ```bash
   # Development (with nodemon)
   npm run dev
   ```
   
   If you wish to optionally seed initial testing data:
   ```bash
   npm run db:seed
   ```

## 🔐 Core API Workflows

1. **Upload & Extract (OCR)**: Users upload a receipt which drops safely into `expenses/draft`. The system fires a parallel `Tesseract` processor that updates the draft autonomously with extracted currency totals.
2. **Submit Expense**: Verifies FX amounts naturally resolving toward the custom Approval Rules Matrix. Expense transitions to `pending`, landing on step 1 seamlessly.
3. **Approval Lifecycle**: Managers or Rule-Enforced Roles iteratively approve the pipeline. `approval_actions` records every structural trace.
4. **Finalization & Odoo Bridging**: Once absolute boundaries max out cleanly, the status marks `approved`. The `odoo/service.js` binds to XML-RPC dynamically establishing the structural records and binary attachments deep within your external ERP.

## 📄 License
ISC
