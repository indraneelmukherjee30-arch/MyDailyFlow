# MyDailyFlow Design Guidelines

## Design Approach

**Selected System**: Material Design 3 with influences from Linear and Notion
**Justification**: This productivity application requires clear information hierarchy, efficient data input patterns, and visual feedback for scheduled items. Material Design provides excellent patterns for dense information display while maintaining accessibility and responsiveness.

**Key Design Principles**:
- Clarity over decoration: Every visual element serves a functional purpose
- Scannable information architecture: Users should quickly parse their daily schedule
- Consistent interaction patterns: Similar actions behave identically throughout
- Progressive disclosure: Show essential information first, details on demand

---

## Typography

**Font Families**:
- Primary: Inter (via Google Fonts) - all UI text, labels, form inputs
- Monospace: JetBrains Mono - time displays, durations, dosage amounts

**Type Scale**:
- Page Headers: text-3xl font-semibold (Dashboard, Weekly View)
- Section Headers: text-xl font-semibold (Today's Schedule, Medications)
- Card Titles: text-lg font-medium (routine item names)
- Body Text: text-base font-normal (descriptions, instructions)
- Labels: text-sm font-medium (form labels, metadata)
- Timestamps: text-sm font-mono (start/end times, durations)
- Helper Text: text-xs (field hints, validation messages)

**Hierarchy Implementation**:
- Distinguish task names vs. medicine names through consistent sizing
- Time indicators always use monospace for alignment
- Priority badges use text-xs font-semibold uppercase

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, and 8** consistently
- Micro-spacing: gap-2, px-2, py-1 (within components)
- Component padding: p-4, p-6 (cards, modals)
- Section spacing: mb-6, mb-8 (between major sections)
- Page margins: px-4 md:px-8 (responsive containers)

**Grid Structure**:
- Desktop (lg+): Two-column layout - sidebar navigation (280px fixed) + main content area
- Tablet (md): Single column with collapsible sidebar drawer
- Mobile: Full-width stack with bottom navigation

**Container Widths**:
- Main content: max-w-6xl mx-auto
- Forms/modals: max-w-2xl
- Timeline cards: w-full with internal max constraints

**Responsive Breakpoints**:
- Mobile-first approach: base → sm → md → lg → xl
- Critical break at md (768px) for sidebar → drawer transition

---

## Component Library

### Navigation & Structure

**Sidebar Navigation** (Desktop):
- Fixed width: w-70
- Logo/branding area at top: h-16 flex items-center px-6
- Navigation links: px-6 py-3 with icon (24px) + text-base
- Active state: increased font-weight and background treatment
- Bottom area: user profile/settings (mt-auto)

**Mobile Bottom Navigation**:
- Fixed bottom bar: h-16
- 4-5 icon buttons evenly spaced
- Active indicator: visual highlight without color references
- Labels: text-xs below icons

**Top App Bar**:
- Height: h-16
- Contains: current view title (text-xl) + actions (add routine, settings)
- Responsive: hamburger menu button (md:hidden) for sidebar toggle

### Routine Timeline View

**Timeline Container**:
- Vertical scrolling list
- Each hour marker: text-sm font-mono with border treatment
- Gap between items: space-y-4

**Routine Item Cards**:
- Full-width cards with rounded-lg borders
- Padding: p-4
- Structure (flex layout):
  - Left: Time indicator (w-20, text-sm font-mono)
  - Center: Content area (flex-1)
    - Title (text-lg font-medium)
    - Duration badge (inline, text-xs)
    - "Why" context (text-sm, truncated with "Read more")
  - Right: Action buttons (w-24, flex gap-2)
- Task cards: distinct border treatment
- Medicine cards: different border treatment with dosage badge
- Priority indicators: High (thick left border), Medium/Low (thinner)

**Empty State**:
- Centered content: min-h-96 flex items-center justify-center
- Icon (48px) + heading (text-xl) + descriptive text (text-sm)
- Primary CTA button: "Add Your First Routine Item"

### Forms & Input Components

**Add/Edit Routine Modal**:
- Modal overlay: backdrop blur
- Modal container: max-w-2xl, rounded-xl, p-6
- Header: text-2xl font-semibold mb-6
- Form sections with clear separation (mb-6 between sections)

**Form Field Pattern**:
- Label: text-sm font-medium mb-2 block
- Input: h-10 px-4 rounded-md border w-full
- Helper text: text-xs mt-1
- Error state: text-xs mt-1 with error styling

**Input Types**:
- Text inputs: Standard height h-10, padding px-4
- Time pickers: Split hour:minute inputs or native time input with h-10
- Select dropdowns: h-10 with chevron icon
- Textarea ("Why" field): min-h-24 px-4 py-3 resize-none
- Radio buttons (Task/Medicine): gap-4 inline-flex with label text-sm
- Priority selector: Three options as button group or segmented control

**"Apply to All Days" Button**:
- Prominent placement below daily view
- Icon + text button: gap-2 items-center
- Size: px-6 py-3 text-base font-medium

### Alarm System UI

**Alarm Notification Modal**:
- Fixed positioning with high z-index
- Centered: max-w-md mx-auto mt-20
- Large visual hierarchy: icon (64px) + title (text-2xl) + time (text-lg font-mono)
- Action buttons: full-width stack on mobile, side-by-side on desktop
  - Dismiss: px-6 py-3 text-base font-semibold
  - Snooze: px-6 py-3 text-base with dropdown for intervals
- Spacing: p-8 with gap-6 between elements

**Snooze Dropdown**:
- Anchored to snooze button
- Options: 5 min, 10 min, 15 min (text-sm, py-2 px-4)
- Hover states with clear selection feedback

### Weekly View Component

**Week Navigation**:
- Header bar with week range (text-lg font-medium)
- Previous/Next week arrows (icon buttons 40px)
- Today button: text-sm font-medium px-4 py-2

**Day Cards Grid**:
- Desktop: grid-cols-7
- Tablet: grid-cols-4 then grid-cols-3
- Mobile: grid-cols-1
- Each day card:
  - Header: Day name (text-sm font-semibold) + date (text-xs)
  - Mini timeline: compact routine list (text-xs, truncated)
  - Click to expand/edit full day view

### Data Display Components

**Badge System**:
- Priority High: px-2 py-1 text-xs font-semibold rounded uppercase
- Priority Medium/Low: px-2 py-1 text-xs font-medium rounded
- Duration: px-2 py-1 text-xs font-mono rounded-full
- Medication dosage: px-2 py-1 text-xs rounded

**Statistics Cards** (Dashboard):
- Grid: grid-cols-1 md:grid-cols-3 gap-4
- Card structure: p-6 rounded-lg
  - Icon (32px)
  - Value (text-3xl font-bold)
  - Label (text-sm)
  - Trend indicator (text-xs with arrow icon)

---

## Animations

**Minimal, Purposeful Motion**:
- Modal entry/exit: duration-200 ease-out scale and opacity
- Card hover: subtle lift effect, no transition
- Form validation: shake animation on error (duration-300)
- Alarm modal: pulse animation on critical alerts
- Page transitions: none - instant for productivity focus
- **Avoid**: Decorative animations, scroll-triggered effects, loading spinners beyond necessary feedback

---

## Accessibility Implementation

**Form Inputs**:
- All inputs have associated labels (for attribute matching id)
- Placeholder text as guidance, not replacement for labels
- Required fields indicated in label text
- Tab order follows logical reading flow
- Error messages use aria-describedby linking

**Focus Management**:
- Visible focus indicators on all interactive elements
- Focus trap within modals
- Focus returns to trigger element on modal close
- Keyboard shortcuts documented for power users

**Screen Reader Support**:
- Landmark regions: nav, main, complementary
- Heading hierarchy never skips levels
- Button and link text describes action clearly
- ARIA labels for icon-only buttons
- Live regions for alarm notifications (aria-live="assertive")

---

## Responsive Behavior

**Breakpoint Strategies**:

**Mobile (base, sm)**:
- Single column layouts throughout
- Full-width modals (slight margin)
- Bottom navigation replacing sidebar
- Stacked form fields
- Condensed routine cards with smaller time indicators

**Tablet (md)**:
- Two-column forms where appropriate
- Drawer sidebar with overlay
- Side-by-side action buttons in modals
- Grid layouts for day selection (2-3 columns)

**Desktop (lg, xl)**:
- Fixed sidebar navigation
- Multi-column forms for efficiency
- Wider timeline cards with more breathing room
- Inline editing capabilities
- Keyboard shortcuts prominent

---

## Images

**No hero images needed** - This is a productivity application focused on functionality over marketing.

**Iconography**:
- Use **Heroicons** (outline style) via CDN
- Icon sizes: 16px (inline), 24px (buttons), 32px (section headers), 48px (empty states), 64px (alarm modal)
- Medicine icon: pill or capsule
- Task icon: check square or clipboard
- Calendar icon: calendar day
- Alarm icon: bell or alert-circle
- Add icon: plus circle
- Priority icons: arrow up (high), minus (medium), arrow down (low)

**Illustrations** (Empty States Only):
- Simple, line-based illustrations for:
  - No routines created yet
  - No medications scheduled
  - Empty search results
- Style: Minimal, single-weight line drawings
- Placement: Centered above empty state text

---

## Special Considerations

**Medication Safety**:
- Dosage information uses larger, highly readable text (text-base font-mono)
- Critical medication instructions prominently displayed
- Confirmation dialogs for deleting medication entries
- Visual distinction between tasks and medications maintained consistently

**Time Display Consistency**:
- Always use 12-hour or 24-hour format consistently (user preference)
- Monospace font for all time displays ensures alignment
- Duration calculations shown clearly (e.g., "30 min", "1h 15min")

**Progressive Enhancement**:
- Core functionality works without JavaScript for form submission
- Web Audio API gracefully degrades with fallback notifications
- Local storage used for draft preservation
- Offline capability consideration in architecture

This design system creates a professional, efficient routine management tool that prioritizes clarity, usability, and accessibility while maintaining visual polish appropriate for daily use.