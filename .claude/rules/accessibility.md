# Accessibility Rules (WCAG 2.1 AA)

## Standard

All UI must conform to **WCAG 2.1 Level AA** across every HTML element and component.

---

## IDs

- Every interactive and landmark element must have a unique, descriptive `id`
- IDs are used to link labels, descriptions, and ARIA relationships
- Format: `kebab-case`, meaningful names — no auto-generated or numeric-only IDs

```tsx
<input id="user-email-input" />
<div id="user-email-error" />
<section id="dashboard-summary-section" />
```

---

## ARIA Attributes

Apply ARIA attributes to all UI elements. Do not leave interactive or dynamic elements unannotated.

| Attribute | When to use |
|---|---|
| `aria-label` | When there is no visible text label for an element |
| `role` | When a semantic HTML element is not available (e.g. `role="alert"`, `role="dialog"`) |
| `aria-describedby` | Link an element to helper/error text via the helper's `id` |
| `aria-labelledby` | Link an element to a visible heading or label via its `id` |
| `aria-required` | On required form fields |
| `aria-invalid` | On fields with validation errors (`aria-invalid="true"`) |
| `aria-expanded` | On toggles, dropdowns, accordions |
| `aria-hidden` | On decorative elements that should be ignored by screen readers |
| `aria-live` | On dynamic regions that update (e.g. `aria-live="polite"` for status messages) |
| `aria-disabled` | On disabled interactive elements |

```tsx
// Form field with error
<label htmlFor="user-email-input">Email</label>
<input
  id="user-email-input"
  type="email"
  aria-required="true"
  aria-invalid={hasError}
  aria-describedby="user-email-error"
/>
<span id="user-email-error" role="alert">
  Please enter a valid email address
</span>

// Icon-only button
<button aria-label="Close dialog" onClick={onClose}>
  <CloseIcon aria-hidden="true" />
</button>

// Expandable section
<button
  aria-expanded={isOpen}
  aria-controls="faq-answer-1"
  id="faq-question-1"
>
  What is this?
</button>
<div id="faq-answer-1" aria-labelledby="faq-question-1" hidden={!isOpen}>
  ...
</div>
```

---

## Keyboard Navigation

All interactive elements must be fully operable via keyboard alone.

| Key | Behaviour |
|---|---|
| `Tab` | Move focus forward through interactive elements |
| `Shift + Tab` | Move focus backward |
| `Enter` / `Space` | Activate buttons, links, checkboxes |
| `Escape` | Close modals, dropdowns, tooltips |
| `Arrow keys` | Navigate within composite widgets (menus, tabs, radio groups) |

### Rules

- Never remove focus outlines — use `outline` styling consistent with the design system, never `outline: none` without a visible replacement
- Focus order must follow the visual reading order (top → bottom, left → right)
- Modals must trap focus inside while open and return focus to the trigger element on close
- Custom interactive elements (divs acting as buttons) must have `tabIndex={0}` and keyboard event handlers alongside click handlers

```tsx
// Custom interactive element
<div
  id="custom-card-action"
  role="button"
  tabIndex={0}
  aria-label="View order details"
  onClick={handleClick}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') handleClick();
  }}
>
  View Details
</div>
```

---

## Semantic HTML

Prefer semantic HTML over generic containers with ARIA roles.

| Use | Instead of |
|---|---|
| `<button>` | `<div role="button">` |
| `<nav>` | `<div role="navigation">` |
| `<main>` | `<div role="main">` |
| `<header>` | `<div role="banner">` |
| `<section>` + `aria-labelledby` | unlabelled `<div>` blocks |

---

## Color & Contrast

- Text contrast ratio must be at least **4.5:1** for normal text and **3:1** for large text (WCAG AA)
- Never convey information using color alone — pair with icons, labels, or patterns
- Decorative images must have `alt=""` or `aria-hidden="true"`
- Meaningful images must have descriptive `alt` text

---

## Forms

- Every input must have an associated `<label>` via `htmlFor` + matching `id`
- Required fields must use `aria-required="true"` and be visually indicated
- Validation errors must appear as `role="alert"` and be linked via `aria-describedby`
- Group related inputs with `<fieldset>` and `<legend>`

---

## Dynamic Content

- Use `aria-live="polite"` for non-critical updates (loading complete, item added)
- Use `aria-live="assertive"` only for critical interruptions (session timeout, errors)
- Page title (`<title>`) must update on route changes in single-page apps

---

## Rules Summary

| Rule | Detail |
|---|---|
| WCAG level | 2.1 AA — all components |
| IDs | Required on all interactive and landmark elements |
| `aria-label` | Required on all elements without visible text |
| `aria-describedby` | Required when helper or error text exists |
| `aria-invalid` | Required on fields with validation errors |
| Keyboard: forward | `Tab` |
| Keyboard: backward | `Shift + Tab` |
| Focus outline | Never removed without a visible replacement |
| Modal focus | Must trap and restore |
| Contrast ratio | Min 4.5:1 (normal text), 3:1 (large text) |
| Semantic HTML | Always preferred over ARIA role overrides |
