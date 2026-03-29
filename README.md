# ReimburseFlow

**ReimburseFlow** is an enterprise-grade Expense and Reimbursement Management platform designed to systematically handle, analyze, and synchronize employee expenses.

Built with a **React + Vite** frontend and a **Node.js, Express, and PostgreSQL** backend, the system is designed symmetrically for multi-tenant environments. It brings native OCR receipt parsing, sophisticated custom dynamic approval workflows, and immediate bidirectional ERP synchronization via Odoo XML-RPC.

## 🚀 Key Features

* **Multi-Tenant Architecture**: Robust `company_id` isolation ensures data privacy and allows scaling across multiple distinct organizational entities.
* **Role-Based Access Control (RBAC)**: Secure user hierarchies distinguishing `admin`, `manager`, and `employee` operational limits. Includes custom React portals for each role.
* **Smart OCR Integration**: Natively utilizes `Tesseract.js` on the backend to process uploaded receipt images, instantly extracting text and autonomously highlighting the maximum financial amount via regex bounding, eliminating manual entry.
* **Dynamic Approval Workflows**: 
  - Hierarchical routing where expenses intelligently route first to Direct Managers or fall into custom rule matrices.
  - Multi-step approval chains enforcing minimal thresholds, mandatory role participation, and sequencing.
  - Granular Audit Trails recording every progression (approved, escalated, rejected) inside natively linked histories.
* **Odoo ERP Synchronization**: Powered by `odoo-xmlrpc`, fully approved expenses alongside their native receipt attachments (`ir.attachment`) instantly map directly to Odoo's `hr.expense` structurally mirroring your backend ERP without human intervention. (A mock sync system is also included for development).

## 🛠 Tech Stack

* **Frontend**: React, Vite, React Router DOM, strict Custom CSS (no Tailwind), Axios.
* **Backend**: Node.js, Express.js
* **Database**: PostgreSQL (`pg` node client with raw SQL queries)
* **Authentication**: JSON Web Tokens (JWT) & `bcryptjs`
* **File Processing**: `multer` for standard uploads, `Path`/`fs` for systematic bound management.
* **Optical Character Recognition (OCR)**: `Tesseract.js` (including native `.traineddata` hosting)
* **ERP Integration**: `odoo-xmlrpc`

## 📂 Project Structure

```text
odoo-reimbursement-management/
├── client/               # React + Vite Frontend
│   ├── src/
│   │   ├── pages/        # Employee (Dashboard), Manager (Queue), Admin (Panel)
│   │   ├── api.js        # Global Axios interceptor injecting localStorage JWTs
│   │   ├── index.css     # Unified Design System tokens (Dark Sidebar / Light Content)
│   │   └── App.jsx       # Routing & AuthContext wrapper
│   └── package.json
├── server/               # Node.js + Express Backend
│   ├── db/               # PostgreSQL connection pool & raw SQL structural migrations
│   ├── middleware/       # System-wide Express middleware (auth, RBAC logic)
│   ├── modules/          # Distinct logical system boundaries (auth, expenses, ocr, odoo)
│   ├── uploads/          # Local static boundaries for Multi-Part uploads
│   ├── index.js          # Entry point linking routing and starting server
│   └── package.json
├── package.json          # Root workspace dependency bounds (concurrently)
└── .gitignore
```

## ⚙️ Requirements & Installation

1. **Prerequisites**: 
   - **Node.js** (v18+ recommended)
   - **PostgreSQL** (v14+ recommended) - **Crucial**: You must have PostgreSQL running locally on port `5432` for the backend's automated DB migrations to succeed on boot.
   - Odoo ERP (Optional: You can simulate it via native MOCK variables)

2. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd odoo-reimbursement-management
   ```

3. **Install Dependencies natively across the entire stack**:
   Open your terminal in the root directory and run:
   ```bash
   # 1. Install root dependencies (concurrently)
   npm install
   
   # 2. Install backend dependencies
   cd server && npm install
   
   # 3. Install frontend dependencies
   cd ../client && npm install
   ```

4. **Environment Configuration**:
   Create a `.env` file in the **`server`** directory containing your specific secrets:
   ```env
   # Server Boundary
   PORT=3000
   
   # Database Native Link (Ensure your local Postgres matches this)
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

## 🚀 How to Run the Project Completely

Thanks to the unified `concurrently` wrapper at the root, you no longer need multiple terminals.

1. Ensure your local PostgreSQL service is actively running.
2. From the **root directory** of the project (`odoo-reimbursement-management/`), execute:

```bash
npm run dev
```

This single command will:
1. Automatically run remaining PostgreSQL DB migrations natively via the server.
2. Spin up the **Node/Express Backend** on `http://localhost:3000`.
3. Spin up the **Vite/React Frontend** seamlessly on `http://localhost:5173`.

You can immediately visit `http://localhost:5173` in your browser to test the authentication boundary and user portals!

## 🔐 Core API Workflows

1. **Upload & Extract (OCR)**: Users upload a receipt via the Employee Dashboard which drops safely into `expenses/draft`. The system fires a parallel `Tesseract` processor that updates the draft autonomously with extracted currency totals.
2. **Submit Expense**: Verifies FX amounts naturally resolving toward the custom Approval Rules Matrix. Expense transitions to `pending`.
3. **Approval Lifecycle**: Managers interacting via the Approval Queue logically approve the pipeline utilizing structurally validated step increments.
4. **Finalization & Odoo Bridging**: Once absolute boundaries max out cleanly, the status marks `approved`. The `odoo/service.js` binds to XML-RPC dynamically establishing the structural records and binary attachments deep within your external ERP.

## 📄 License
ISC
