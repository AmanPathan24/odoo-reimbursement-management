# Phase 07: Live Currency Engine - Context

**Gathered:** 2026-03-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement the foundation caching and service integrations for automated FX conversions using node.
</domain>

<decisions>
## Implementation Decisions

### Service Execution Layer
- **D-01:** Lazy load with TTL cache. Trigger FX update on-demand rather than relying on endless server polling loops, caching the latest response inside process memory for exactly 60 minutes.

### Error Fallback Strategy
- **D-02:** Silently use the last known cache up to 24 hours. Only fail loudly and reject the conversion request if the API is unreachable and no cache exists within a 24-hour threshold.

### Country-to-Currency Mapping
- **D-03:** Trust the external `restcountries` API implicitly for now to extract accurate currency tuples from country inputs. Construct the service function so an override dictionary mapped in JSON could be quickly implemented later if regional exceptions arise.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Scope
- `.planning/ROADMAP.md` — Phase 07 Scope boundary
- `.planning/REQUIREMENTS.md` — Requirements REQ-19, REQ-20
</canonical_refs>
