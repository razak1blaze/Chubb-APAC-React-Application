# Styling Rules

## Stack

- **SCSS** for all component and global styles
- **Tailwind CSS** integrated alongside SCSS for utility classes
- No inline styles — no `style={{}}` in JSX

---

## Design Token System

Tokens are organized in three layers. Never skip a layer or use raw primitive values directly in components.

```
Primitives  →  Semantics  →  Component tokens
```

### Layer 1 — Primitives (`tokens/_primitives.scss`)

Raw values. Never used directly in components or semantic styles.

```scss
// Color palette
$color-blue-500: #2563eb;
$color-blue-600: #1d4ed8;
$color-red-500:  #ef4444;
$color-green-500: #22c55e;
$color-gray-50:  #f9fafb;
$color-gray-900: #111827;
$color-white:    #ffffff;

// Spacing scale
$space-1: 4px;
$space-2: 8px;
$space-3: 12px;
$space-4: 16px;
$space-6: 24px;
$space-8: 32px;

// Typography
$font-size-sm:  0.875rem;
$font-size-md:  1rem;
$font-size-lg:  1.125rem;
$font-size-xl:  1.25rem;
$font-weight-regular: 400;
$font-weight-medium:  500;
$font-weight-bold:    700;

// Radius
$radius-sm: 4px;
$radius-md: 8px;
$radius-lg: 12px;
$radius-xl: 16px;

// Shadows
$shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
$shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
$shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.15);

// Breakpoints
$bp-sm:  576px;
$bp-md:  768px;
$bp-lg:  1024px;
$bp-xl:  1280px;
```

---

### Layer 2 — Semantics (`tokens/_semantics.scss`)

Purpose-driven aliases. These are what components and styles consume.

```scss
@use 'primitives' as *;

// Intent colors
$color-primary:   $color-blue-500;
$color-secondary: $color-gray-900;
$color-danger:    $color-red-500;
$color-success:   $color-green-500;

// Surface & text
$color-bg:        $color-gray-50;
$color-surface:   $color-white;
$color-text:      $color-gray-900;

// Spacing semantics
$spacing-sm:  $space-2;
$spacing-md:  $space-4;
$spacing-lg:  $space-6;
$spacing-xl:  $space-8;

// Typography semantics
$text-sm:  $font-size-sm;
$text-md:  $font-size-md;
$text-lg:  $font-size-lg;
$text-xl:  $font-size-xl;
```

---

### Layer 3 — Component Tokens (`tokens/_components.scss`)

Component-specific tokens that map to semantics.

```scss
@use 'semantics' as *;

// Button
$btn-padding-sm:  $spacing-sm $spacing-md;
$btn-padding-md:  $spacing-md $spacing-lg;
$btn-radius:      $radius-md;

// Card
$card-padding:    $spacing-lg;
$card-radius:     $radius-lg;
$card-shadow:     $shadow-md;

// Input
$input-padding:   $spacing-sm $spacing-md;
$input-radius:    $radius-sm;
```

---

## Theme Support (Light / Dark / Brand)

Themes are declared as CSS custom properties on the root element so they can be swapped at runtime.

### `tokens/_themes.scss`

```scss
:root,
[data-theme='light'] {
  --color-primary:   #{$color-primary};
  --color-secondary: #{$color-secondary};
  --color-danger:    #{$color-danger};
  --color-success:   #{$color-success};
  --color-bg:        #{$color-bg};
  --color-surface:   #{$color-surface};
  --color-text:      #{$color-text};
}

[data-theme='dark'] {
  --color-bg:      #0f172a;
  --color-surface: #1e293b;
  --color-text:    #f8fafc;
  --color-primary: #60a5fa;
}

[data-theme='brand'] {
  --color-primary:   #e8172c; // example brand primary
  --color-secondary: #1a1a2e;
  --color-bg:        #f5f5f5;
}
```

Components always consume CSS variables, never raw SCSS values:

```scss
.btn-primary {
  background-color: var(--color-primary);
  color: var(--color-surface);
}
```

---

## Responsive Mixins (`tokens/_mixins.scss`)

```scss
@use 'primitives' as *;

@mixin mobile {
  @media (max-width: #{$bp-sm}) { @content; }
}

@mixin tablet {
  @media (min-width: #{$bp-sm}) and (max-width: #{$bp-lg}) { @content; }
}

@mixin desktop {
  @media (min-width: #{$bp-lg}) { @content; }
}

@mixin large-screen {
  @media (min-width: #{$bp-xl}) { @content; }
}
```

Usage in components:

```scss
.card {
  padding: var(--spacing-lg);

  @include mobile {
    padding: var(--spacing-md);
  }
}
```

---

## Reusable Utility Classes (`styles/_utilities.scss`)

Common size/intent classes that map to tokens. These are the classes used directly in JSX alongside Tailwind.

```scss
// Spacing
.p-sm  { padding: $spacing-sm; }
.p-md  { padding: $spacing-md; }
.p-lg  { padding: $spacing-lg; }
.p-xl  { padding: $spacing-xl; }

// Typography
.text-sm { font-size: $text-sm; }
.text-md { font-size: $text-md; }
.text-lg { font-size: $text-lg; }
.text-xl { font-size: $text-xl; }

// Intent
.text-primary   { color: var(--color-primary); }
.text-secondary { color: var(--color-secondary); }
.text-danger    { color: var(--color-danger); }
.text-success   { color: var(--color-success); }

// Radius
.rounded-sm { border-radius: $radius-sm; }
.rounded-md { border-radius: $radius-md; }
.rounded-lg { border-radius: $radius-lg; }

// Shadows
.shadow-sm { box-shadow: $shadow-sm; }
.shadow-md { box-shadow: $shadow-md; }
.shadow-lg { box-shadow: $shadow-lg; }

// Responsive visibility
.hide-mobile  { @include mobile  { display: none; } }
.hide-desktop { @include desktop { display: none; } }
```

---

## Token File Structure

```
src/
  styles/
    tokens/
      _primitives.scss   # raw values — never used directly in components
      _semantics.scss    # purpose-driven aliases
      _components.scss   # component-specific tokens
      _themes.scss       # light, dark, brand CSS variables
      _mixins.scss       # responsive media query mixins
    _utilities.scss      # reusable intent/size classes
    global.scss          # imports all tokens and utilities
```

---

## Rules Summary

| Rule | Detail |
|---|---|
| No raw primitive values in components | Always go through semantic or component tokens |
| No inline styles | No `style={{}}` in JSX |
| Theme via CSS vars | Use `var(--token)` so themes swap at runtime |
| Responsive via mixins | Use `@include mobile`, `@include desktop` — no hardcoded breakpoints |
| Class names | Meaningful, intent-driven (`.text-danger`, `.p-md`, `.shadow-lg`) |
| Single token file entry | All tokens imported through `global.scss` |
