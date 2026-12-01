---
name: radar-engineering-guardrails
description: Prevent recurring architecture, TypeScript, Zod, async, and maintainability failures in the Radar Next.js frontend. Use before implementing, modifying, refactoring, or reviewing any Radar .ts/.tsx code, especially components, hooks, providers, API contracts, scanner state, tables, forms, and shared UI.
---

# Radar Engineering Guardrails

## Mission

Implement the requested change without degrading Radar's architecture, type safety, runtime contracts, or maintainability.

A change is not complete merely because it renders or compiles. It must preserve the repository's boundaries and conventions, validate external data, handle asynchronous work correctly, and remain understandable.

This skill is a project-specific engineering contract. Repository code, installed dependency versions, ESLint configuration, TypeScript configuration, and existing documented architecture are the source of truth. Do not invent conventions or replace working project patterns with personal preferences.

## 1. Mandatory workflow: inspect before editing

Before writing code:

1. Identify the exact feature and files affected.
2. Read the target file completely enough to understand its responsibilities.
3. Inspect its callers, callees, neighboring components, relevant hooks/providers, schemas, and tests.
4. Find the canonical API contract and the installed version of any library whose API you will use.
5. Inspect the relevant `package.json` scripts, `tsconfig`, and ESLint configuration when the task touches their rules.
6. State the existing pattern you will preserve and the smallest architectural change needed.

Do not infer a contract from a component's expectations. Trace the data from its origin.

If an existing implementation is unclear, search the repository for the established pattern before introducing a new abstraction. If the contract cannot be established, stop and report the missing information rather than guessing, widening types, or adding a passthrough.

## 2. Responsibility boundaries: prevent monolithic code

### Required design

Keep each component, hook, provider, and function cohesive.

A React component should primarily coordinate and render a focused UI responsibility. It should not simultaneously become the API client, schema validator, domain service, state machine, formatter, and presentation layer.

Separate responsibilities when they have independent reasons to change:

- Transport/API access: request execution and transport-level error handling.
- Runtime validation: parsing untrusted payloads at the boundary.
- Domain transformation: pure, typed conversion into application concepts.
- State transitions: deterministic state/event transitions.
- UI orchestration: local interaction and presentation state.
- Rendering: focused components and reusable UI primitives.

Use the repository's existing folder and module conventions. Do not create a new architectural layer for a one-line operation.

### Extraction rules

Extract a child component when a section has a distinct UI responsibility, meaningful inputs, or independent reuse/testing value.

Extract a custom hook when it encapsulates a coherent stateful behavior or interaction lifecycle. Do not create hooks that merely rename a few `useState` calls.

Extract a pure function when it performs domain transformation, formatting, validation orchestration, or deterministic decision-making that can be tested independently.

Prefer composition through `children` and focused subcomponents when it produces a clearer API. Avoid proliferating boolean props that select substantially different component modes.

### Forbidden refactoring shortcuts

- Do not move a large block unchanged into a generic helper solely to get below `max-lines-per-function`.
- Do not split a component into dozens of trivial one-line components.
- Do not create pass-through components, hooks, services, or repositories that add no behavior, ownership, validation, or abstraction.
- Do not add wrapper layers that only rename or forward every argument unchanged.
- Do not introduce a generic framework or factory for one use case.
- Do not duplicate state in a parent and child when one owner or a derived value is sufficient.
- Do not place unrelated functions in a shared utility merely because they are used by more than one file.
- Do not turn an entire route/layout into a Client Component to support one interactive child.

A good extraction reduces conceptual coupling. A bad extraction only moves lines.

### Complexity limits

Treat existing ESLint thresholds as architectural feedback, not as a formatting game. If a function exceeds the repository's configured limits, identify the branching responsibilities and simplify the design. Use guard clauses, discriminated unions, lookup tables, and focused domain functions where they make the logic clearer.

Do not evade `complexity`, `max-statements`, `max-lines-per-function`, or `max-lines` by disabling rules, adding inline suppressions, or mechanically relocating code.

## 3. Type safety: no type-system escape hatches

### Non-negotiable rules

- Do not introduce `any`.
- Do not use `as` assertions, angle-bracket assertions, or non-null assertions to silence a mismatch.
- Do not add `@ts-ignore`, `@ts-nocheck`, or ESLint suppressions to make the change pass.
- Do not weaken `strict`, `noUncheckedIndexedAccess`, or `exactOptionalPropertyTypes`.
- Do not let untyped values flow into React state, props, domain functions, or return values.
- Prefer `unknown` at genuinely untrusted boundaries, then narrow it with validation or type guards.
- Do not use broad types such as `object` or `Record<string, any>` when the actual structure is known.

If a type mismatch appears, trace it to its source. Correct the source contract, add a real adapter, or narrow the value. Do not cast the symptom away.

### Runtime boundary rule

Static TypeScript types do not validate JSON at runtime.

Treat values from HTTP responses, JSON parsing, browser storage, URL parameters, SSE/WebSocket events, third-party SDKs, and caught exceptions as untrusted until validated.

At each external boundary:

1. Receive the value as `unknown` (or use an API client whose response is already runtime-validated).
2. Validate it with the canonical Zod schema or an appropriate type guard.
3. Convert it into the narrow Radar domain type if the external representation differs.
4. Pass only validated, typed data to downstream application code.

Validate once at the boundary. Do not repeatedly parse already-trusted values in every child component.

A failed parse must remain an explicit failure. Do not silently coerce malformed data into a success-shaped object or hide missing required fields with defaults.

## 4. Zod contracts: deliberate, version-correct schemas

- Inspect the installed Zod version and follow its current API. Do not copy examples from a different major/minor version without verification.
- Do not introduce deprecated APIs. Follow the installed version's replacement guidance. The current lint output specifically flags older forms such as `.email()`, `.datetime()`, `.passthrough()`, deprecated error parameters, `.safe()`, `ElementRef`, and `ZodIssueCode`.
- Keep one canonical schema for each external contract where the repository architecture allows it. Infer TypeScript types from schemas rather than maintaining drifting duplicates.
- Keep frontend schemas aligned with actual backend responses. Do not invent fields, mark required fields optional, or widen unions just to accommodate an unexplained payload.
- Use discriminated unions for event/status variants where the payload shape differs by variant.
- Make object-key behavior an explicit contract decision:
  - Use the default object behavior when unknown keys should not enter the domain model.
  - Use strict rejection when the contract must reject unknown keys.
  - Use a loose/passthrough form only when forward-compatible preservation of unknown keys is a documented requirement.
- Never use passthrough/loose parsing as a shortcut to avoid understanding the response shape.
- Document why a schema is intentionally open and test that behavior.
- Do not use `z.any()` to bypass validation. Use `z.unknown()` only when the value is genuinely opaque and will be narrowed before use.

A schema is a boundary contract, not a way to make TypeScript stop complaining.

## 5. Avoid pass-throughs and hidden coupling

Before adding a wrapper, adapter, provider, helper, or generic type, answer:

1. What responsibility does this layer own?
2. What invariant does it enforce?
3. What dependency does it hide or stabilize?
4. What would become harder if it were removed?

If the answers are "none" or "it forwards the same value", do not add the layer.

### Pass-through anti-patterns

Avoid:
- `function getData() { return api.getData(); }` when it adds no policy, typing, or stable boundary.
- Components that only render one child and forward every prop without adding semantics.
- Hooks that only return another hook's result unchanged.
- Schema wrappers that accept every unknown field because the model does not know the contract.
- DTOs that duplicate another type without mapping or enforcing a boundary.
- Re-export chains that obscure the real owner of a symbol.

A pass-through can be justified when it deliberately creates a stable public API, isolates a vendor dependency, applies authorization, validates data, normalizes errors, or enforces a domain invariant. Make that purpose explicit.

### Coupling anti-patterns

- UI components must not know database, transport, or vendor SDK internals.
- A consumer must not depend on unrelated fields merely because they happen to be present in a large response object.
- Do not share mutable state across unrelated components without an explicit owner.
- Do not compare values from different domains/enums directly. Map them through an explicit conversion.
- Do not make one feature's internal types the accidental public contract of another feature.
- Avoid circular dependencies and imports across feature boundaries that bypass the intended shared/domain layer.

Prefer narrow interfaces and explicit adapters over passing large raw objects through the component tree.

## 6. React and Next.js boundaries

- Default to Server Components for non-interactive UI and server-side data preparation.
- Add `"use client"` only where state, effects, event handlers, browser APIs, or client-only dependencies require it.
- Keep client boundaries as low in the tree as practical.
- Do not duplicate server data into client state without a clear interaction requirement.
- Do not use effects to derive values that can be calculated during render.
- Effects synchronize with external systems; they are not a general-purpose place to orchestrate application logic.
- Clean up subscriptions, listeners, observers, and timers.
- Give state one clear owner. Derive values instead of maintaining redundant copies.
- Use the existing UI primitives and component conventions before creating new ones.
- Keep component-specific props/types near the component; move types to shared contracts only when they are genuinely shared.

### Third-party React libraries

Respect the installed library's documented lifecycle and React Compiler compatibility.

If React Compiler warns that an API returns non-memoizable functions (for example, table or virtualizer APIs), do not blindly wrap the returned object in `useMemo`/`useCallback`, disable the warning, or pass unstable functions into memoized children. Keep the library object within its owning component/hook unless its documentation explicitly supports sharing.

## 7. Async operations and error handling

### Promise discipline

- Do not pass an async function directly to a React callback attribute that expects `void` when the configured `no-misused-promises` rule disallows it.
- Use a synchronous event handler that invokes a separately defined async operation.
- A `void` fire-and-forget call is acceptable only when the invoked operation owns a deliberate rejection-handling path. `void` does not handle errors by itself.
- Every promise must be awaited, returned, handled with a rejection handler, or explicitly and safely marked as intentionally ignored.
- Do not declare a function `async` if it has no `await` and no semantic need to return a Promise.
- Do not leave empty callbacks or placeholder async functions.

### Error discipline

- Catch values as `unknown`.
- Narrow with `instanceof Error`, a known error schema, or a shared normalization helper before reading fields.
- Do not assume arbitrary thrown values contain `.message`, `.data`, or `.error`.
- Do not swallow errors or convert failures into plausible success defaults.
- Preserve error categories where they matter: network/transport, HTTP, validation, authorization, and domain failure.
- Avoid repeated catch/log/rethrow layers that add no useful context.
- Use the repository's approved logging mechanism. Do not leave debug `console.log`/`console.info` calls in committed code.

### Async UI lifecycle

- Set pending/loading state before work begins and reset it in `finally` when appropriate.
- Prevent stale requests from overwriting newer state using the repository's established cancellation/request-identity pattern.
- Avoid duplicate submissions where the operation must be single-flight.
- Keep user-facing error messages actionable without exposing secrets or raw customer data.

## 8. Radar scanner and event-state integrity

Scanner status is domain state, not a visual guess.

- Preserve the existing scanner/API event contract and phase model. Do not invent new event names, phases, or terminal transitions.
- Keep event payloads runtime-validated and typed.
- Centralize transition rules in a deterministic transition function or the existing state owner.
- Model event variants explicitly and handle supported transitions exhaustively.
- Distinguish transport failure, HTTP failure, parse failure, scanner failure, cancellation, completion, and active/running state.
- Do not infer that a scan completed merely because the UI stopped receiving events.
- Do not independently mutate scanner status from unrelated components.
- Do not add retries, polling, heartbeat behavior, or fallback status transitions without tracing the backend contract and existing implementation.
- Add or update tests for meaningful state/event transitions, including invalid and terminal cases.

Any refactor touching scanner state must preserve the observable contract for the API and frontend consumers.

## 9. Operators, nullability, and formatting

- Choose `??` when only `null`/`undefined` should trigger a fallback.
- Choose `||` when every falsy value (`0`, `false`, `""`, `NaN`) should trigger a fallback. Do not replace one with the other mechanically.
- Do not add optional chaining to a value whose type guarantees it is non-nullish. Correct the type or boundary if reality differs.
- Do not add redundant truthiness checks.
- Do not convert a boolean with `Boolean(value)` when it is already boolean.
- Do not rely on implicit object-to-string conversion. Avoid `[object Object]`.
- Use explicit, domain-specific formatters for numbers, dates, ports, identifiers, and labels.
- Do not interpolate values into template literals if the type is not already an appropriate string; format or convert intentionally.
- Do not concatenate nullable strings/numbers without normalizing the values first.
- Do not use conditional expressions or optional chains solely to satisfy lint. Preserve intended runtime semantics.

## 10. Environment configuration

- Do not access `process.env` directly in application components or helpers when Radar's centralized environment module is available.
- Use the project's typed and validated environment module.
- Add new variables to the central schema and preserve server-only/client-exposed distinctions.
- Do not duplicate environment parsing or invent local fallback values that conceal missing configuration.

## 11. Deterministic quality gates

Skills guide behavior; tools enforce it. Never treat this document as a substitute for compiler, lint, tests, or CI.

Before declaring the task complete:

1. Inspect `package.json` and use the repository's actual scripts. Do not invent a `typecheck` script.
2. Run the relevant lint command.
3. Run the actual TypeScript check configured by the repository (for example, the existing typecheck script or `tsc --noEmit` if that is the established command).
4. Run focused tests for the changed behavior.
5. Run broader required tests when the change crosses shared contracts, providers, scanner state, or API boundaries.
6. Review the final diff for suppressions, casts, `any`, placeholder callbacks, debug logs, redundant wrappers, and unrelated edits.
7. Report commands and their actual results. Never claim a check passed if it was not run.

Do not "fix" lint by disabling rules, loosening compiler options, changing thresholds, or mass-formatting unrelated files.

## 12. Required pre-implementation checklist

Before coding, answer these questions internally:

- [ ] What is the source of truth for the data contract?
- [ ] Which parts are untrusted and where are they validated?
- [ ] Which existing module owns this behavior?
- [ ] Is this a Server Component or does it genuinely require a client boundary?
- [ ] What is the single responsibility of each component/hook/function being changed?
- [ ] Am I adding a wrapper/pass-through that owns no invariant?
- [ ] Am I coupling UI to transport, vendor, or unrelated domain details?
- [ ] Can the types express the real state without `any` or assertions?
- [ ] Are Zod APIs current for the installed version?
- [ ] Are all promises and errors handled?
- [ ] Does this preserve scanner/API state semantics where relevant?
- [ ] What tests prove the behavior?

If any answer is unknown, inspect the repository or ask for the missing contract. Do not guess.

## 13. Required post-implementation review

Review the diff as a skeptical maintainer, not as the author trying to justify it.

Reject or revise the change if it introduces:

- A component/hook/function that combines unrelated responsibilities.
- A mechanical extraction whose only purpose is passing a line/complexity threshold.
- A pass-through layer without a clear invariant or boundary.
- Raw API/vendor data flowing deep into UI components.
- `any`, unsafe assertions, non-null assertions, or lint suppressions.
- Loose/passthrough schemas without a documented compatibility requirement.
- Deprecated dependency APIs.
- Async event callbacks or floating promises with no deliberate error path.
- Empty callbacks, fake defaults, swallowed exceptions, or debug logs.
- Direct environment access outside the central module.
- Unnecessary optional chaining, incorrect fallback operators, or implicit stringification.
- Unjustified client boundaries, redundant state, or unsafe memoization of third-party APIs.
- Unrelated changes that inflate the diff.

The final response for a coding task must summarize the design decisions, files changed, validation commands actually run, and any unresolved warnings or limitations.
