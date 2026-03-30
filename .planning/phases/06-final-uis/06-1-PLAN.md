---
phase: 06
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/App.jsx
  - client/src/components/Navigation.jsx
  - client/src/pages/Dashboard.jsx
autonomous: true
requirements:
  - REQ-6
must_haves:
  truths:
    - User can navigate using top nav
    - Manager can view their inbox containing pending expenses
  artifacts:
    - path: client/src/components/Navigation.jsx
    - path: client/src/pages/Dashboard.jsx
  key_links:
    - from: client/src/pages/Dashboard.jsx
      to: "/api/expenses"
---

<objective>
Build the core Application Navigation and the Manager "Inbox" Dashboard Paradigm.
Purpose: Create an explicit "Action Required" inbox paradigm sorting effectively for managers, utilizing shadcn cards and badge natively.
Output: The `Navigation.jsx` layout wrapper and `Dashboard.jsx`.
</objective>

<execution_context>
@.agent/get-shit-done/workflows/execute-plan.md
@.agent/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/06-final-uis/06-UI-SPEC.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Bootstrap UI Dependencies</name>
  <files>client/components.json</files>
  <action>Run the CLI commands to add the initial shadcn components. 
  Command to run in `/client`: `npx shadcn@latest add button card badge skeleton`. 
  This establishes the structural dependencies mandated by the design contract.</action>
  <verify>
    <automated>ls client/src/components/ui/button.jsx && ls client/src/components/ui/card.jsx</automated>
  </verify>
  <done>Shadcn button, card, badge, and skeleton components injected safely into workspace.</done>
</task>

<task type="auto">
  <name>Task 2: Implement Navigation and Guards</name>
  <files>client/src/App.jsx, client/src/components/Navigation.jsx</files>
  <read_first>client/src/index.css</read_first>
  <action>
  1. Update `Navigation.jsx` to render a top navigation bar mapping JWT role context logically. Include links: `Dashboard`, `Settings` (if role='admin'), and `Logout`. Render with standard 16px body type.
  2. Implement an Axios interceptor within `App.jsx` (or a global auth context) wrapping `Bearer <token>` into `Authorization` headers and enforcing global 401 unauthenticated pushes back efficiently.
  </action>
  <verify>
    <automated>grep -n "Settings" client/src/components/Navigation.jsx</automated>
  </verify>
  <done>App.jsx includes routing logic securely rendering Navigation with responsive padding.</done>
</task>

<task type="auto">
  <name>Task 3: Unified Dashboard Map (Inbox Paradigm)</name>
  <files>client/src/pages/Dashboard.jsx</files>
  <read_first>server/modules/expenses/controller.js</read_first>
  <action>
  Create `Dashboard.jsx`. Extract current user's JWT `role` string.
  - If `Employee`: Fetch `GET /api/expenses?author=self`. Render generic list items. Provide a "New Expense" CTA using `<Button className="bg-primary">New Expense</Button>`.
  - If `Manager/Admin/Director`: Fetch `GET /api/expenses?status=pending`. Resolve an elegant "Action Required" Inbox paradigm using shadcn `<Card className="bg-secondary p-4">`. Render OCR text and Expense Amount prominently.
  - Render an empty state using exactly: `You're all caught up!` (Heading) and `No pending approvals.` (Body text).
  </action>
  <verify>
    <automated>grep -n "action required" client/src/pages/Dashboard.jsx -i || true</automated>
  </verify>
  <done>Seamless Role checking organically renders distinct dashboard elements natively.</done>
</task>

</tasks>

<verification>
Dashboard successfully fetches expenses matching context rules. Navigation links to correct sub-routes dynamically tracking role string state securely.
</verification>

<success_criteria>
- The UI properly fetches `/api/expenses?status=pending` for managers.
- Shadcn components initialized correctly.
</success_criteria>

<output>
After completion, create `.planning/phases/06-final-uis/06-01-SUMMARY.md`
</output>
