# Quick Reference Guide - Apple Design System

## 🚀 Getting Started

### Import Components
```tsx
import { Button, Input, Alert, Badge } from '@/components/common'
```

### Create a Simple Form
```tsx
'use client'
import { useState } from 'react'
import { Button, Input, Alert } from '@/components/common'

export default function MyForm() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      // Your logic here
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <Alert variant="error">{error}</Alert>}
      <Input
        type="email"
        label="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Button variant="primary" type="submit" disabled={loading}>
        {loading ? 'Submitting...' : 'Submit'}
      </Button>
    </form>
  )
}
```

## 📦 Component API Reference

### Button
```tsx
<Button
  variant="primary" // | "secondary" | "outline" | "ghost"
  size="md" // | "sm" | "lg"
  type="submit"
  disabled={false}
  fullWidth={false}
  onClick={handler}
>
  Click Me
</Button>
```

### Input
```tsx
<Input
  type="email" // text, password, number, tel, url
  label="Email"
  placeholder="your@email.com"
  value={value}
  onChange={handler}
  error={errorMessage}
  helperText="Help text"
  disabled={false}
  required={true}
/>
```

### Textarea
```tsx
<Textarea
  label="Message"
  placeholder="Enter your message"
  value={value}
  onChange={handler}
  maxLength={500}
  showCharCount={true}
  rows={4}
  error={errorMessage}
  helperText="Helper text"
/>
```

### Select
```tsx
<Select
  label="Choose"
  placeholder="Select option"
  value={value}
  onChange={handler}
  options={[
    { label: 'Option 1', value: '1' },
    { label: 'Option 2', value: '2' }
  ]}
/>
```

### Checkbox
```tsx
<Checkbox
  label="I agree"
  checked={checked}
  onChange={handler}
  error={errorMessage}
  helperText="Helper text"
/>
```

### Badge
```tsx
<Badge
  variant="primary" // | "secondary" | "success" | "warning" | "error" | "neutral"
  size="sm" // | "md" | "lg"
>
  Label
</Badge>
```

### Alert
```tsx
<Alert
  variant="success" // | "error" | "warning" | "info"
  title="Title"
  closable={true}
  onClose={handler}
>
  Alert message
</Alert>
```

### Container
```tsx
<Container maxWidth="lg"> {/* sm | md | lg | xl | 2xl */}
  Content
</Container>
```

### LoadingSpinner
```tsx
<LoadingSpinner size="md" /> {/* | "sm" | "lg" */}
```

## 🎨 CSS Classes Quick Ref

### Colors
```tsx
// Text
text-black dark:text-white
text-gray-600 dark:text-gray-400
text-blue-500 dark:text-blue-400

// Background
bg-white dark:bg-black
bg-gray-50 dark:bg-gray-900
bg-blue-500

// Borders
border-gray-300 dark:border-gray-700
border-red-500 (error)
```

### Spacing
```tsx
// Padding
p-4, px-4, py-4
p-6, px-6, py-6

// Margin
m-4, mx-4, my-4
m-6, mx-6, my-6

// Gap (flexbox/grid)
gap-4, gap-6, gap-8
```

### Text
```tsx
// Size
text-sm, text-base, text-lg, text-xl, text-2xl, text-3xl, text-4xl

// Weight
font-light (300)
font-normal (400)
font-medium (500)
font-semibold (600)
font-bold (700)

// Alignment
text-left, text-center, text-right
```

### Layout
```tsx
// Flexbox
flex, items-center, justify-center, flex-col, gap-4

// Grid
grid, grid-cols-1, grid-cols-2, grid-cols-3
md:grid-cols-2, lg:grid-cols-3

// Position
absolute, relative, fixed, sticky
```

### Responsive
```tsx
// Prefix breakpoints
sm: (640px)
md: (768px)
lg: (1024px)
xl: (1280px)
2xl: (1536px)

// Example
<div className="w-full md:w-1/2 lg:w-1/3">
  Responsive width
</div>
```

## 🌙 Dark Mode

All components support dark mode automatically. Use `dark:` prefix:

```tsx
<div className="bg-white dark:bg-black">
  Automatically switches based on system preference
</div>
```

## ✨ Common Patterns

### Form Layout
```tsx
<form className="space-y-6 max-w-md">
  <Input label="Name" />
  <Input label="Email" type="email" />
  <Textarea label="Message" maxLength={500} />
  <Checkbox label="I agree to terms" />
  <Button type="submit" fullWidth>Submit</Button>
</form>
```

### Card Grid
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {items.map(item => (
    <ModernCard
      key={item.id}
      icon={<Icon className="w-6 h-6" />}
      title={item.title}
      description={item.description}
      badge={item.badge}
    />
  ))}
</div>
```

### Loading State
```tsx
const [loading, setLoading] = useState(false)

<Button disabled={loading}>
  {loading && <LoadingSpinner size="sm" className="mr-2" />}
  {loading ? 'Loading...' : 'Submit'}
</Button>
```

### Error Handling
```tsx
const [error, setError] = useState('')

{error && <Alert variant="error">{error}</Alert>}

<Input
  error={error ? "This field is required" : undefined}
/>
```

## 📏 Spacing Scale

| Value | px | Usage |
|-------|----|----|
| xs | 4 | Tiny gaps, minimal spacing |
| sm | 8 | Small spacing between elements |
| md | 16 | Default spacing |
| lg | 24 | Large sections |
| xl | 32 | Extra large spacing |
| 2xl | 48 | Between major sections |
| 3xl | 64 | Page-level spacing |

Usage in Tailwind:
```tsx
p-2 (8px) // = 0.5rem
p-4 (16px) // = 1rem
p-6 (24px) // = 1.5rem
p-8 (32px) // = 2rem
```

## 🎯 Color Reference

### Primary Colors
- Blue: `#0071e3` - Buttons, links, primary actions
- Green: `#34c759` - Success, confirmations
- Red: `#ff3b30` - Errors, destructive actions
- Yellow: `#ff9500` - Warnings, alerts

### Neutral Colors
- White: `#ffffff`
- Black: `#000000`
- Gray 50: `#f5f5f7`
- Gray 600: `#86868b`

## 🔗 Links & Resources

- Full Documentation: See `DESIGN_SYSTEM.md`
- Component Examples: Visit `/showcase` page
- Design Principles: Check `REDESIGN_SUMMARY.md`
- Global Styles: See `src/app/globals.css`

## 📱 Responsive Breakpoints

```
Mobile: < 640px
Tablet: 640px - 1024px
Desktop: > 1024px
```

Use prefixes:
```tsx
md:  // 640px and up
lg:  // 1024px and up
xl:  // 1280px and up
2xl: // 1536px and up
```

## ⚡ Performance Tips

1. Use `lazy` import for heavy components
2. Split large forms into sections
3. Use `key` prop on lists
4. Implement loading states for async actions
5. Cache API responses when appropriate

## 🐛 Debugging

### Check Component Props
```tsx
// Open browser DevTools and inspect element
// Look for data attributes and classes
<Button data-testid="submit-btn" />
```

### Inspect Styling
```tsx
// Tailwind classes are applied directly
// Use browser DevTools to see computed styles
// Check CSS in globals.css for variables
```

## 🚨 Common Issues

**Issue**: Components look broken
**Solution**: Ensure Tailwind CSS is properly configured and globals.css is imported

**Issue**: Dark mode not working
**Solution**: Check if `dark:` prefix is used correctly and system has dark mode enabled

**Issue**: Spacing looks off
**Solution**: Use consistent spacing scale (4px grid), not random pixel values

---

**Version**: 1.0.0  
**Last Updated**: 2024
