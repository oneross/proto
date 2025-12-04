# Guest App Best Practices

Standards for generated web applications.

---

## Tech Stack

- **Framework**: React 18+ with functional components
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **State**: React hooks for local, Zustand for global (if needed)
- **Build**: Vite

## Code Standards

### Components
- One component per file
- Named exports preferred
- Props interfaces defined inline or co-located
- Destructure props in function signature

```typescript
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export function Button({ label, onClick, variant = 'primary' }: ButtonProps) {
  return (
    <button
      className={variant === 'primary' ? 'bg-blue-500' : 'bg-gray-500'}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
```

### File Structure
```
guest-app/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Route-level components (if routing needed)
│   ├── hooks/          # Custom hooks
│   ├── utils/          # Pure functions
│   ├── types/          # Shared TypeScript types
│   ├── App.tsx
│   └── main.tsx
├── public/
├── index.html
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

### Naming
- Components: PascalCase (`UserProfile.tsx`)
- Hooks: camelCase with `use` prefix (`useAuth.ts`)
- Utils: camelCase (`formatDate.ts`)
- Types: PascalCase (`User`, `ApiResponse`)

### Styling
- Tailwind utility classes for most styling
- Extract repeated patterns to components, not CSS
- Dark mode: use `dark:` variants, respect `prefers-color-scheme`
- Responsive: mobile-first with `sm:`, `md:`, `lg:` breakpoints

### State Management
- useState for component-local state
- useReducer for complex local state
- Zustand store only if state shared across distant components
- Avoid prop drilling beyond 2 levels

### Error Handling
- Wrap async operations in try/catch
- Display user-friendly error messages
- Log errors to console in development
- Use Error Boundaries for component failures

### Accessibility
- Semantic HTML elements
- ARIA labels where needed
- Keyboard navigation support
- Focus management on modals/dialogs
- Color contrast ratios (4.5:1 minimum)

### Performance
- Lazy load routes with `React.lazy`
- Memoize expensive computations with `useMemo`
- Memoize callbacks with `useCallback` when passed to children
- Avoid inline object/array creation in render

---

## What NOT to Do

- No class components
- No `any` types (use `unknown` if truly unknown)
- No inline styles (use Tailwind)
- No `// @ts-ignore` without explanation
- No console.log in production code
- No hardcoded strings (extract to constants)
