---
phase: 06
plan: 03
type: execute
wave: 2
depends_on: ["06-01"]
files_modified:
  - client/src/pages/Settings.jsx
autonomous: true
requirements:
  - REQ-5
  - REQ-7
must_haves:
  truths:
    - Admin can view current configured approval engine policies
    - Admin can append new multi-level steps bridging arrays securely
    - UI triggers the primary CTA dynamically saving configs
  artifacts:
    - path: client/src/pages/Settings.jsx
  key_links:
    - from: client/src/pages/Settings.jsx
      to: "POST /api/settings/rules"
---

<objective>
Assemble an intuitive Admin Settings Matrix allowing global system configuration mapping multi-level rules.
Purpose: Replaces JSON configuration complexity with a beautiful React UI using standard `radix` forms natively pushing state overrides cleanly.
Output: `Settings.jsx`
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
  <name>Task 1: Add Shadcn Form Dependencies</name>
  <files>client/components.json</files>
  <action>Run the CLI commands to add `input`, `label`, and `select`. Command: `npx shadcn@latest add input label select form`. This provides the necessary accessibility-friendly configuration inputs.</action>
  <verify>
    <automated>ls client/src/components/ui/input.jsx</automated>
  </verify>
  <done>Shadcn components initialized cleanly.</done>
</task>

<task type="auto">
  <name>Task 2: Top-Level Rules Matrix (`Settings.jsx`)</name>
  <files>client/src/pages/Settings.jsx</files>
  <read_first>server/modules/settings/controller.js</read_first>
  <action>
  Create `client/src/pages/Settings.jsx`. (Mount conditional explicitly verifying `role === 'admin'`).
  - Read `GET /api/settings/rules`. Render existing `Rule` components mapping arrays ordered `DESC` by `amount`. Use standard card designs matching `radix-maia` preset logic.
  - Implement a form block allowing inputs dynamically tracking `threshold_amount` natively.
  </action>
  <verify>
    <automated>grep -n "threshold" client/src/pages/Settings.jsx -i || true</automated>
  </verify>
  <done>Admins natively view the baseline rule bounds gracefully rendered via Tailwind cards.</done>
</task>

<task type="auto">
  <name>Task 3: Cascading Steps & Execution Button</name>
  <files>client/src/pages/Settings.jsx</files>
  <action>
  Extend `Settings.jsx` context capturing inner `steps` mapping arrays:
  - Inside each Rule Editor, render a dynamic list mapping strings allowing admins to append `manager`, `admin`, or `director` iteratively.
  - Form validation: provide a final Primary Call To Action using the string explicitly defined in `UI-SPEC.md`: `<Button className="bg-primary">Save Policy</Button>`.
  - Wire the button securely to `POST /api/settings/rules` dispatching JSON arrays asynchronously.
  </action>
  <verify>
    <automated>grep -n "Save Policy" client/src/pages/Settings.jsx || true</automated>
  </verify>
  <done>React matrix cleanly translates complex array mutations sending correctly formed JSON back natively.</done>
</task>

</tasks>

<verification>
App natively allows Admins mapping JSON overrides completely cleanly masking implementation inside elegant interfaces.
</verification>

<success_criteria>
- The settings page properly fetches and saves rule JSON payload strings.
- Only Admin users can trigger the component view conditionally.
</success_criteria>

<output>
After completion, create `.planning/phases/06-final-uis/06-03-SUMMARY.md`
</output>
