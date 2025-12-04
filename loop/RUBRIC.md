# Spec Rubric

Defines what constitutes a "good spec" for mode transitions.

---

## Required Attributes (weight: 2 each)

- [ ] **Problem statement**: What problem does this solve?
- [ ] **Target user**: Who is this for?
- [ ] **Core user flow**: At least one primary flow described

## Important Attributes (weight: 1 each)

- [ ] **Value proposition**: Why would someone use this?
- [ ] **Key screens/views**: Main UI surfaces identified
- [ ] **Primary actions**: What can users do?
- [ ] **Data involved**: What information is created/consumed?
- [ ] **Tech constraints**: Platform, browser, device requirements

## Nice to Have (weight: 0.5 each)

- [ ] **Success metrics**: How do we know it's working?
- [ ] **Edge cases**: What could go wrong?
- [ ] **Error states**: How are failures handled?
- [ ] **Accessibility**: A11y considerations noted
- [ ] **Security**: Auth, data privacy considerations
- [ ] **Performance**: Speed/scale requirements

---

## Scoring

**Maximum possible**: 19 points
- Required: 3 × 2 = 6
- Important: 5 × 1 = 5
- Nice to have: 6 × 0.5 = 3
- Subtotal: 14 base + 5 bonus for depth = 19

**Thresholds**:
- `START → SPEC`: 5 points (any mix of attributes)
- `SPEC → WIREFRAME`: 10 points (~70% of base)
- `WIREFRAME → DEMO`: 12 points (all required + most important)

---

## Evaluation Notes

Claude Loop should:
1. Parse SPEC.md for evidence of each attribute
2. Score conservatively (partial info = 0.5 credit)
3. Identify highest-value missing attribute for hints.md
4. Log scoring rationale to claude-trace.log
