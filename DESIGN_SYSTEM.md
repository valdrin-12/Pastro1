# Apple-Inspired Design System

## Overview

This design system implements Apple's design principles focused on minimalism, elegance, and excellent user experience. Every component is crafted with attention to detail, white space, and smooth interactions.

## Core Design Principles

### 1. **Minimalism**
- Remove unnecessary elements
- Focus on content and core functionality
- Clean, uncluttered layouts
- Generous use of white space

### 2. **Clarity**
- Clear typography hierarchy
- Intuitive navigation
- Descriptive labels and helpful text
- Consistent visual language

### 3. **System Typography**
- Primary font: `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif`
- Font weights: 300 (light), 400 (regular), 500 (medium), 600 (semibold), 700 (bold)
- Line height: 1.5 for readability
- Letter spacing: Tight for headings, normal for body

### 4. **Color Palette**

```
Accent Blue: #0071e3 (Primary actions and highlights)
Light Blue: #e8f0fe (Backgrounds)
Dark Blue: #003d99 (Hover states)

Neutrals:
- White: #ffffff
- Black: #000000
- Light Gray: #f5f5f7
- Medium Gray: #86868b
- Dark Gray: #1d1d1f

Semantic:
- Success: #34c759
- Warning: #ff9500
- Error: #ff3b30
- Info: #30b0c0
```

### 5. **Spacing System**
```
4px = 0.25rem
8px = 0.5rem
12px = 0.75rem
16px = 1rem
24px = 1.5rem
32px = 2rem
48px = 3rem
64px = 4rem
```

### 6. **Border Radius**
- Small elements: 6px (rounded-md in Tailwind)
- Medium elements: 8px (rounded-lg)
- Large elements: 12px (rounded-xl)
- Badges: Full (rounded-full)

### 7. **Shadows**
```
Subtle: 0 1px 3px rgba(0, 0, 0, 0.1)
Soft: 0 4px 6px rgba(0, 0, 0, 0.1)
Medium: 0 10px 15px rgba(0, 0, 0, 0.1)
Elevated: 0 20px 25px rgba(0, 0, 0, 0.1)
```

### 8. **Animations & Transitions**
- Duration: 150ms for subtle, 200-300ms for main interactions
- Easing: cubic-bezier(0.4, 0, 0.2, 1) (ease-in-out)
- Hover effects: Slight color shift or shadow increase
- Loading states: Smooth spinner animation

## Component Library

### Input Components

#### **Button**
- Variants: `primary`, `secondary`, `outline`, `ghost`
- Sizes: `sm` (small), `md` (medium), `lg` (large)
- States: default, hover, active, disabled, loading
- Example: `<Button variant="primary" size="lg">Click me</Button>`

#### **Input**
- Text, email, password, number, tel, url
- States: default, focused, error, disabled
- Optional icon support
- Helper text and error messages
- Example: `<Input type="email" label="Email" placeholder="..." />`

#### **Textarea**
- Multi-line text input
- Optional character counter
- Resizable with max-height
- Example: `<Textarea label="Message" maxLength={500} showCharCount />`

#### **Select**
- Dropdown menu with custom styling
- Optional placeholder
- Accessible keyboard navigation
- Example: `<Select label="Category" options={options} />`

#### **Checkbox**
- Custom styled checkbox
- Optional label
- Example: `<Checkbox label="I agree" />`

### Display Components

#### **Badge**
- Variants: `primary`, `secondary`, `success`, `warning`, `error`, `neutral`
- Sizes: `sm`, `md`, `lg`
- Inline display with rounded-full
- Example: `<Badge variant="success">Active</Badge>`

#### **Alert**
- Variants: `success`, `error`, `warning`, `info`
- Optional closable with callback
- Icon and optional title
- Example: `<Alert variant="success" title="Success">Operation completed</Alert>`

#### **Hero**
- Large banner section for landing pages
- Gradient backgrounds
- Centered content with CTA
- Example: See homepage implementation

#### **Cards**
- **ModernCard**: Generic card with icon, title, description, badge
- **ModernServiceCard**: Service selection card with features list
- Used in grids for layout

### Layout Components

#### **Container**
- Responsive max-width wrapper
- Sizes: `sm`, `md`, `lg`, `xl`, `2xl`
- Auto padding on mobile
- Example: `<Container maxWidth="lg">Content</Container>`

#### **ModernHeader**
- Sticky navigation header
- Scroll blur effect on desktop
- Mobile menu toggle
- User dropdown with profile options
- Example: See layout implementation

### Utility Components

#### **LoadingSpinner**
- Animated loading indicator
- Sizes: `sm`, `md`, `lg`
- Used in buttons and loading states
- Example: `<LoadingSpinner size="md" />`

## Design Patterns

### 1. **Forms**
```tsx
<form className="space-y-6">
  <Input label="Full Name" placeholder="Your name" />
  <Input label="Email" type="email" placeholder="your@email.com" />
  <Textarea label="Message" maxLength={500} showCharCount />
  <Checkbox label="I agree to terms" />
  <Button type="submit" variant="primary" fullWidth>Submit</Button>
</form>
```

### 2. **Cards Grid**
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {items.map(item => (
    <ModernCard key={item.id} {...item} />
  ))}
</div>
```

### 3. **Alert Messages**
```tsx
{error && <Alert variant="error" title="Error">{error}</Alert>}
{success && <Alert variant="success" title="Success">Changes saved</Alert>}
```

### 4. **Loading States**
```tsx
<Button disabled={loading}>
  {loading && <LoadingSpinner size="sm" className="mr-2" />}
  {loading ? 'Loading...' : 'Submit'}
</Button>
```

## Dark Mode Support

All components support dark mode via Tailwind's `dark:` prefix:
```tsx
<div className="bg-white dark:bg-black text-black dark:text-white">
  Content automatically adapts to system preference
</div>
```

## Accessibility

- Semantic HTML elements
- ARIA labels where appropriate
- Keyboard navigation support
- Focus states with visible focus rings
- Color contrast WCAG AA compliance
- Form error states clearly indicated

## Code Examples

### Complete Login Form
```tsx
'use client'

import { useState } from 'react'
import Input from '@/components/common/Input'
import Button from '@/components/common/Button'
import Alert from '@/components/common/Alert'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      // Your login logic here
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black flex items-center">
      <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto p-6 space-y-6">
        {error && <Alert variant="error">{error}</Alert>}
        
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
    </div>
  )
}
```

### Service Card Grid
```tsx
export default function Services() {
  const services = [
    {
      icon: Home,
      title: 'Home Cleaning',
      description: 'Professional residential cleaning',
      features: ['Detailed', 'Eco-friendly', '24/7 Available'],
    },
    // ... more services
  ]

  return (
    <div className="py-24 bg-white dark:bg-black">
      <Container>
        <h2 className="text-4xl font-light text-center mb-16">Our Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <ModernServiceCard key={service.title} {...service} />
          ))}
        </div>
      </Container>
    </div>
  )
}
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari 14+
- Mobile Safari on iOS 14+
- Android Chrome

## Performance Tips

1. Use `lazy` loading for images
2. Implement Code Splitting for routes
3. Minimize bundle size with tree-shaking
4. Use CSS variables for theming
5. Optimize fonts loading with `font-display: swap`

## Future Enhancements

- [ ] Animation library integration (Framer Motion)
- [ ] Toast notification component
- [ ] Modal dialog component
- [ ] Tooltip component
- [ ] Pagination component
- [ ] Tabs component
- [ ] Advanced data table
- [ ] File upload component
- [ ] Date picker component
- [ ] Rich text editor

---

**Last Updated**: 2024
**Version**: 1.0.0
**Maintainer**: Design System Team
