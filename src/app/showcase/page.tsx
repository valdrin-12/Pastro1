'use client'

import { useState } from 'react'
import { AlertCircle, Check, Info, Zap } from 'lucide-react'
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Container,
  Hero,
  Input,
  LoadingSpinner,
  ModernCard,
  Select,
  Textarea,
} from '@/components/common'

export default function ComponentShowcase() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [checked, setChecked] = useState(false)

  const handleLoadingDemo = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 2000)
  }

  const serviceExample = {
    icon: Zap,
    title: 'Fast Cleaning',
    description: 'Get your space sparkling clean in no time',
    features: ['Quick service', 'Professional', 'Eco-friendly'],
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white dark:bg-black border-b border-gray-200 dark:border-gray-800 backdrop-blur">
        <Container>
          <div className="py-4">
            <h1 className="text-2xl font-light text-black dark:text-white">
              Component Showcase
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Browse all available components in the design system
            </p>
          </div>
        </Container>
      </div>

      {/* Content */}
      <Container className="py-12">
        <div className="space-y-16">
          {/* Buttons Section */}
          <section>
            <h2 className="text-3xl font-light text-black dark:text-white mb-8">
              Buttons
            </h2>
            <div className="space-y-6">
              {/* Button Variants */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  Variants
                </h3>
                <div className="flex flex-wrap gap-4">
                  <Button variant="primary">Primary Button</Button>
                  <Button variant="secondary">Secondary Button</Button>
                  <Button variant="outline">Outline Button</Button>
                  <Button variant="ghost">Ghost Button</Button>
                </div>
              </div>

              {/* Button Sizes */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  Sizes
                </h3>
                <div className="flex flex-wrap gap-4 items-center">
                  <Button size="sm">Small</Button>
                  <Button size="md">Medium</Button>
                  <Button size="lg">Large</Button>
                </div>
              </div>

              {/* Button States */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  States
                </h3>
                <div className="flex flex-wrap gap-4">
                  <Button variant="primary" disabled>
                    Disabled
                  </Button>
                  <Button variant="primary" onClick={handleLoadingDemo}>
                    {loading && <LoadingSpinner size="sm" className="mr-2" />}
                    {loading ? 'Loading...' : 'Click to Load'}
                  </Button>
                </div>
              </div>
            </div>
          </section>

          {/* Inputs Section */}
          <section>
            <h2 className="text-3xl font-light text-black dark:text-white mb-8">
              Form Inputs
            </h2>
            <div className="space-y-6 max-w-md">
              <Input
                label="Email Address"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
              />

              <Input
                label="Phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
              />

              <Textarea
                label="Message"
                placeholder="Your message here..."
                maxLength={200}
                showCharCount
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
              />

              <Select
                label="Category"
                placeholder="Select a category"
                options={[
                  { label: 'Residential', value: 'residential' },
                  { label: 'Commercial', value: 'commercial' },
                  { label: 'Industrial', value: 'industrial' },
                ]}
              />

              <Checkbox
                label="I agree to the terms and conditions"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
              />
            </div>
          </section>

          {/* Badges Section */}
          <section>
            <h2 className="text-3xl font-light text-black dark:text-white mb-8">
              Badges
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  Variants
                </h3>
                <div className="flex flex-wrap gap-3">
                  <Badge variant="primary">Primary</Badge>
                  <Badge variant="secondary">Secondary</Badge>
                  <Badge variant="success">Success</Badge>
                  <Badge variant="warning">Warning</Badge>
                  <Badge variant="error">Error</Badge>
                  <Badge variant="neutral">Neutral</Badge>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  Sizes
                </h3>
                <div className="flex flex-wrap gap-3 items-center">
                  <Badge size="sm">Small</Badge>
                  <Badge size="md">Medium</Badge>
                  <Badge size="lg">Large</Badge>
                </div>
              </div>
            </div>
          </section>

          {/* Alerts Section */}
          <section>
            <h2 className="text-3xl font-light text-black dark:text-white mb-8">
              Alerts
            </h2>
            <div className="space-y-4 max-w-2xl">
              <Alert variant="success" title="Success!">
                Your changes have been saved successfully.
              </Alert>

              <Alert variant="error" title="Error occurred">
                Something went wrong. Please try again later.
              </Alert>

              <Alert variant="warning" title="Warning">
                Please review the information before proceeding.
              </Alert>

              <Alert variant="info" title="Information">
                This is an informational message for the user.
              </Alert>
            </div>
          </section>

          {/* Cards Section */}
          <section>
            <h2 className="text-3xl font-light text-black dark:text-white mb-8">
              Cards
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <ModernCard
                  key={i}
                  icon={<Check className="w-6 h-6" />}
                  title={`Service ${i}`}
                  description="Professional cleaning service with attention to detail"
                  badge="Popular"
                />
              ))}
            </div>
          </section>

          {/* Loading Spinner Section */}
          <section>
            <h2 className="text-3xl font-light text-black dark:text-white mb-8">
              Loading States
            </h2>
            <div className="flex items-center gap-8">
              <div className="flex flex-col items-center gap-2">
                <LoadingSpinner size="sm" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Small</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <LoadingSpinner size="md" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Medium</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <LoadingSpinner size="lg" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Large</span>
              </div>
            </div>
          </section>

          {/* Colors Section */}
          <section>
            <h2 className="text-3xl font-light text-black dark:text-white mb-8">
              Color Palette
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { name: 'Blue', bg: '#0071e3' },
                { name: 'Green', bg: '#34c759' },
                { name: 'Red', bg: '#ff3b30' },
                { name: 'Yellow', bg: '#ff9500' },
                { name: 'Gray', bg: '#86868b' },
                { name: 'Black', bg: '#000000' },
              ].map((color) => (
                <div key={color.name} className="text-center">
                  <div
                    className="w-full aspect-square rounded-lg mb-3 border border-gray-200 dark:border-gray-800"
                    style={{ backgroundColor: color.bg }}
                  ></div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {color.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{color.bg}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Typography Section */}
          <section>
            <h2 className="text-3xl font-light text-black dark:text-white mb-8">
              Typography
            </h2>
            <div className="space-y-6">
              <div>
                <p className="text-5xl font-light text-black dark:text-white">
                  Display Large (5xl, light)
                </p>
              </div>
              <div>
                <p className="text-4xl font-light text-black dark:text-white">
                  Display Medium (4xl, light)
                </p>
              </div>
              <div>
                <p className="text-3xl font-light text-black dark:text-white">
                  Heading Large (3xl, light)
                </p>
              </div>
              <div>
                <p className="text-2xl font-light text-black dark:text-white">
                  Heading Medium (2xl, light)
                </p>
              </div>
              <div>
                <p className="text-xl font-medium text-black dark:text-white">
                  Heading Small (xl, medium)
                </p>
              </div>
              <div>
                <p className="text-base font-normal text-gray-700 dark:text-gray-300">
                  Body text (base, normal) - Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                </p>
              </div>
              <div>
                <p className="text-sm font-normal text-gray-600 dark:text-gray-400">
                  Small text (sm, normal) - Secondary information or helper text
                </p>
              </div>
            </div>
          </section>
        </div>
      </Container>

      {/* Footer spacing */}
      <div className="h-24"></div>
    </div>
  )
}
