---
phase: 06
plan: 02
type: execute
wave: 2
depends_on: ["06-01"]
files_modified:
  - client/src/pages/ExpenseDetail.jsx
autonomous: true
requirements:
  - REQ-10
must_haves:
  truths:
    - User can view individual expense details
    - App renders the step-by-step history matching PG `approval_actions` log
    - Manager can trigger accept/reject dynamically
  artifacts:
    - path: client/src/pages/ExpenseDetail.jsx
  key_links:
    - from: client/src/pages/ExpenseDetail.jsx
      to: "POST /api/expenses/:id/approve"
---

<objective>
Assemble the precise Expense Detail context enabling a 1-click execution hook while visualizing the status timeline graphically mapping `approval_actions` from Postgres natively.
Purpose: Create an immutable, highly transparent view of each workflow request utilizing `shadcn` cards natively tracking real-time Approval Status Timelines.
Output: `ExpenseDetail.jsx`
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
  <name>Task 1: Add Shadcn Avatar and Separator</name>
  <files>client/components.json</files>
  <action>Run the CLI commands to add `avatar` and `separator`. Command: `npx shadcn@latest add avatar separator`. This facilitates aesthetic timelines and profile cards.</action>
  <verify>
    <automated>ls client/src/components/ui/separator.jsx</automated>
  </verify>
  <done>Shadcn components initialized cleanly.</done>
</task>

<task type="auto">
  <name>Task 2: Build The Timeline Visualization</name>
  <files>client/src/pages/ExpenseDetail.jsx</files>
  <read_first>server/modules/expenses/controller.js</read_first>
  <action>
  Create `client/src/pages/ExpenseDetail.jsx`. 
  - Fetch `GET /api/expenses/:id`. Map the JSON dynamically rendering a Tailwind `div` timeline sequence extracting historical `approval_actions` entries (e.g. `['Draft', 'OCR Scanning', 'Manager XYZ', 'Approved']`).
  - Use `Separator` components vertically bridging the `Card` logs mapping chronological dates perfectly to a `date-fns` wrapper.
  - Present data mapped organically inside `14px` (Detail) strings mirroring `.planning/phases/06-final-uis/06-UI-SPEC.md` rules.
  </action>
  <verify>
    <automated>grep -n "timeline" client/src/pages/ExpenseDetail.jsx -i || true</automated>
  </verify>
  <done>User views timeline perfectly mapping steps backward chronologically securely tracking changes.</done>
</task>

<task type="auto">
  <name>Task 3: Executive Actions Control Block</name>
  <files>client/src/pages/ExpenseDetail.jsx</files>
  <action>
  If the `current_approver_id` natively mirrors the JWT user `id` context tracking logic, unhide a bold floating action block dynamically:
  - `Approve` button utilizing base `bg-primary` native mapping strings securely pushing `POST /api/expenses/:id/approve` safely updating the database context correctly.
  - `Reject` button mapping `bg-destructive` triggering a JS confirmation prompt safely using perfectly: `Reject: Are you sure you want to reject this expense?`
  - In case of failure from API, render a toast or text: `Approval failed. Please try again.`
  </action>
  <verify>
    <automated>grep -n "bg-destructive" client/src/pages/ExpenseDetail.jsx</automated>
  </verify>
  <done>1-click actions elegantly pushing asynchronous data updates resolving the engine mapping rules.</done>
</task>

</tasks>

<verification>
App executes Expense Detail page rendering chronologically valid timeline bounds natively triggering approve API requests.
</verification>

<success_criteria>
- ExpenseDetail.jsx maps the Postgres timeline efficiently
- Destructive/Accent action layout correctly applies config from 06-UI-SPEC
</success_criteria>

<output>
After completion, create `.planning/phases/06-final-uis/06-02-SUMMARY.md`
</output>
