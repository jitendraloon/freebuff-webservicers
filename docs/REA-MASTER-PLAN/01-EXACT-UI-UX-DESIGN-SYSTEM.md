# EXACT UI/UX DESIGN SYSTEM — WebServicers
**Version:** 1.0 | **Source:** `src/app/globals.css`, `tailwind.config.ts`, `src/components/ui/*`, `src/components/shell/*`

---

## 1. Design Tokens (CSS Variables)

### 1.1 Color System — `src/app/globals.css` (Light + Dark)

```css
:root {
  /* === Base === */
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;
  --popover: 0 0% 100%;
  --popover-foreground: 222.2 84% 4.9%;
  --muted: 210 40% 96.1%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --ring: 221.2 83.2% 53.3%;
  --radius: 0.5rem;
  --radius-control: 0.375rem;

  /* === Primary (Brand Blue) === */
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  --primary-text: 221.2 83.2% 43.3%;
  --primary-subtle: 221.2 83.2% 93%;
  --accent: 221.2 83.2% 93%;
  --accent-foreground: 221.2 83.2% 43.3%;

  /* === Semantic === */
  --success: 142.1 76.2% 36.3%;
  --success-foreground: 355.7 100% 97.3%;
  --success-subtle: 142.1 76.2% 92%;
  --warning: 38 92% 50%;
  --warning-foreground: 48 96% 89%;
  --warning-subtle: 48 96% 94%;
  --danger: 0 84.2% 60.2%;
  --danger-foreground: 0 0% 98%;
  --danger-subtle: 0 84.2% 95%;
  --lilac: 263.4 70% 50.4%;
  --lilac-foreground: 270 20% 98%;
  --lilac-subtle: 263.4 70% 94%;

  /* === Brand Accents === */
  --brand-mint: 158 64% 52%;
  --brand-mint-subtle: 158 64% 92%;
  --brand-lilac: 263 70% 50%;
  --brand-lilac-subtle: 263 70% 94%;
  --brand-peach: 24 95% 53%;
  --brand-peach-subtle: 24 95% 94%;

  /* === CopilotKit / Insight Cards === */
  --insight-surface: 220 14% 96%;
  --insight-border: 220 14% 88%;
  --insight-foreground: 222.2 84% 12%;
  --copilot-gradient: linear-gradient(135deg, hsl(var(--brand-lilac-subtle)), hsl(var(--brand-mint-subtle)));

  /* === Sidebar / Shell === */
  --sidebar: 0 0% 100%;
  --sidebar-foreground: 222.2 84% 4.9%;
  --sidebar-border: 214.3 31.8% 91.4%;
  --sidebar-ring: 221.2 83.2% 53.3%;
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --card: 222.2 84% 4.9%;
  --card-foreground: 210 40% 98%;
  --popover: 222.2 84% 4.9%;
  --popover-foreground: 210 40% 98%;
  --muted: 217.2 32.6% 17.5%;
  --muted-foreground: 215 20.2% 65.1%;
  --border: 217.2 32.6% 17.5%;
  --input: 217.2 32.6% 17.5%;
  --ring: 224.3 76.3% 48%;
  --primary: 224.3 76.3% 48%;
  --primary-foreground: 222.2 47.4% 11.2%;
  --primary-text: 224.3 76.3% 58%;
  --primary-subtle: 224.3 76.3% 18%;
  --accent: 217.2 32.6% 17.5%;
  --accent-foreground: 210 40% 98%;
  --success: 142.1 70.6% 45.3%;
  --success-subtle: 142.1 70.6% 15%;
  --warning: 38 92% 55%;
  --warning-subtle: 38 92% 15%;
  --danger: 0 62.8% 50.6%;
  --danger-subtle: 0 62.8% 15%;
  --lilac: 263.4 70% 60%;
  --lilac-subtle: 263.4 70% 15%;
  --insight-surface: 217.2 32.6% 12%;
  --insight-border: 217.2 32.6% 20%;
  --insight-foreground: 210 40% 98%;
  --copilot-gradient: linear-gradient(135deg, hsl(var(--brand-lilac)/0.15), hsl(var(--brand-mint)/0.15));
  --sidebar: 222.2 84% 4.9%;
  --sidebar-foreground: 210 40% 98%;
  --sidebar-border: 217.2 32.6% 17.5%;
}
```

### 1.2 Spacing & Typography Scale

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | 0.25rem (4px) | Micro gaps |
| `--space-2` | 0.5rem (8px) | Compact gaps |
| `--space-3` | 0.75rem (12px) | Standard gaps |
| `--space-4` | 1rem (16px) | Base unit |
| `--space-5` | 1.25rem (20px) | Section gaps |
| `--space-6` | 1.5rem (24px) | Large gaps |
| `--space-8` | 2rem (32px) | XL gaps |

| Font Size | Class | Line Height |
|-----------|-------|-------------|
| 10px | `text-[10px]` | 1.4 |
| 11px | `text-[11px]` | 1.4 |
| 12px | `text-xs` | 1.5 |
| 13px | `text-[13px]` | 1.5 |
| 14px | `text-sm` | 1.5 |
| 16px | `text-base` | 1.6 |
| 18px | `text-lg` | 1.6 |
| 20px | `text-xl` | 1.4 |
| 24px | `text-2xl` | 1.3 |
| 30px | `text-3xl` | 1.2 |

**Font Families:**
- UI: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- Mono: `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`

### 1.3 Shadow & Elevation

| Level | Box Shadow | Usage |
|-------|------------|-------|
| 1 | `0 1px 2px rgba(0,0,0,0.05)` | Cards, inputs |
| 2 | `0 4px 12px rgba(0,0,0,0.08)` | Modals, dropdowns |
| 3 | `0 8px 24px rgba(0,0,0,0.12)` | Popovers, tooltips |
| 4 | `0 16px 48px rgba(0,0,0,0.16)` | Drawers, sheets |

---

## 2. Component Library — `src/components/ui/*`

### 2.1 Core Components

| Component | File | Variants | Key Props |
|-----------|------|----------|-----------|
| **Button** | `Button.tsx` | `primary`, `secondary`, `outline`, `ghost`, `danger`, `success` | `size: sm/md/lg`, `loading`, `icon`, `fullWidth` |
| **Input** | `Input.tsx` | `default`, `error`, `success` | `label`, `error`, `icon`, `type`, `disabled` |
| **Card** | `Card.tsx` | `default`, `insight`, `bordered` | `className`, `children`, `footer` |
| **Badge** | `Badge.tsx` | `neutral`, `primary`, `success`, `warning`, `danger`, `lilac` | `variant: sm/md/lg`, `dot`, `icon` |
| **DataTable** | `DataTable.tsx` | Sortable, filterable, pagination | `columns[]`, `data[]`, `rowKey`, `emptyMessage` |
| **Dropdown** | `Dropdown.tsx` | Trigger: button/link | `items[]`, `onSelect`, `align` |
| **Modal** | `Modal.tsx` | `sm`, `md`, `lg`, `xl`, `full` | `open`, `onClose`, `title`, `description` |
| **Tabs** | `Tabs.tsx` | `default`, `pills`, `underline` | `tabs[]`, `defaultTab`, `onChange` |
| **PageHeader** | `PageHeader.tsx` | — | `title`, `subtitle`, `actions`, `breadcrumb` |
| **StatusBadge** | `_components/StatusBadge.tsx` | Status-specific tones | `status`, `size` |

### 2.2 Shell Components — `src/components/shell/*`

| Component | Purpose | Layout |
|-----------|---------|--------|
| **AdminShell** | Admin console layout | Sidebar (280px) + Topbar (64px) + Main |
| **AdminSidebar** | Admin navigation | Collapsible, grouped by domain |
| **AdminTopbar** | Admin header | Search, notifications, user menu, theme toggle |
| **DashboardShell** | Portal layout | Sidebar (260px) + Topbar (56px) + Main |
| **DashboardSidebar** | Portal navigation | Workspace shortcuts, account, settings |
| **DashboardTopbar** | Portal header | Wallet balance, notifications, user avatar |
| **Navbar** | Marketing header | Logo, nav links, CTA, mobile menu |
| **Footer** | Marketing footer | Links, social, legal, newsletter |

---

## 3. Page Layout Patterns

### 3.1 Marketing Pages — `(marketing)` Route Group
```tsx
// layout.tsx
<div className="bg-copilot-gradient min-h-screen antialiased">
  <Navbar />
  <main>{children}</main>
  <Footer />
</div>
```
- **Gradient background**: `bg-copilot-gradient` (var `--copilot-gradient`)
- **Container**: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- **Section rhythm**: `space-y-16 sm:space-y-24`

### 3.2 Portal Pages — `(portal)` Route Group
```tsx
// layout.tsx
<div data-cpki-design="workspace" data-cpki-theme="light" className="min-h-screen bg-[var(--sidebar)] text-[var(--foreground)]">
  <DashboardShell>{children}</DashboardShell>
</div>
```
- **CSS variables**: `bg-[var(--sidebar)] text-[var(--foreground)]`
- **CopilotKit attributes**: `data-cpki-design`, `data-cpki-theme`
- **Sidebar**: Fixed left, collapsible to 72px (icons only)
- **Topbar**: Sticky, `z-40`, backdrop blur

### 3.3 Admin Pages — `(admin)` Route Group
```tsx
// layout.tsx
<div data-cpki-design="workspace" data-cpki-theme="light" className="min-h-screen bg-[var(--sidebar)] text-[var(--foreground)]">
  <AdminShell>{children}</AdminShell>
</div>
```
- **Wider sidebar**: 280px expanded, 80px collapsed
- **Topbar**: Global search (cmd+k), notifications, impersonation indicator
- **Breadcrumb**: Auto-generated from route segments

---

## 4. Interaction Patterns

### 4.1 Data Fetching — Zero Mock Data Policy

```tsx
// ❌ NEVER: Static mock data in components
const DATA = [{ id: 1, name: "Fake" }];

// ✅ ALWAYS: Server Components + API routes
// app/(admin)/admin/orders/page.tsx
export default async function OrdersPage() {
  const orders = await fetch('/api/admin/orders').then(r => r.json());
  return <OrdersTable data={orders} />;
}

// ✅ OR: Client component with SWR/React Query
const { data } = useSWR('/api/admin/orders', fetcher);
```

### 4.2 Server Actions — Mutations
```tsx
// app/(portal)/dashboard/orders/actions.ts
'use server';
import { db } from '@/server/db';
import { revalidatePath } from 'next/cache';

export async function createOrder(input: OrderInput) {
  const order = await db.order.create({ data: input });
  revalidatePath('/dashboard/orders');
  return order;
}
```

### 4.3 Loading & Error States

| State | Pattern | Component |
|-------|---------|-----------|
| **Initial Load** | `Suspense` boundary + `loading.tsx` | `CardSkeleton`, `TableSkeleton` |
| **Data Refresh** | `useTransition` + optimistic UI | `Button loading` prop |
| **Error** | `error.tsx` boundary | `ErrorCard` with retry action |
| **Empty** | Conditional render | `DataTable emptyMessage` |

### 4.4 Form Validation — Zod + Server Actions
```tsx
// lib/validators.ts
export const orderSchema = z.object({
  items: z.array(orderItemSchema).min(1),
  currency: z.enum(SUPPORTED_CURRENCIES).default(DEFAULT_CURRENCY),
  couponCode: z.string().max(64).optional(),
  briefJson: z.record(z.unknown()).optional(),
});

// Server Action
export async function placeOrder(formData: FormData) {
  const parsed = orderSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors };
  // ... create order
}
```

---

## 5. CopilotKit Integration

### 5.1 Configuration — `app/api/copilotkit/route.ts`
```typescript
// Runtime: Node.js (not Edge)
// Skills: orderLookup, seoAudit, billingSummary, smmOrderStatus
// Context: current user, active workspace, permissions
```

### 5.2 UI Components
| Component | Location | Purpose |
|-----------|----------|---------|
| **CopilotSidebar** | `src/components/copilot/CopilotSidebar.tsx` | Persistent AI assistant |
| **CopilotPopup** | `src/components/copilot/CopilotPopup.tsx` | Floating action button |
| **CopilotTextarea** | `src/components/copilot/CopilotTextarea.tsx` | AI-enhanced inputs |

### 5.3 Custom Skills (Server-Side)
```typescript
// server/copilot/skills/orderLookup.ts
export const orderLookupSkill = {
  name: "orderLookup",
  description: "Look up order details by reference or ID",
  parameters: z.object({ reference: z.string() }),
  handler: async ({ reference }) => {
    const order = await db.order.findUnique({ where: { reference } });
    return order ? formatOrderForCopilot(order) : "Order not found";
  },
};
```

---

## 6. Accessibility (WCAG 2.1 AA)

| Requirement | Implementation |
|-------------|----------------|
| **Color Contrast** | All tokens meet 4.5:1 (text) / 3:1 (UI) in light & dark |
| **Focus Visible** | `focus-visible:ring-2 focus-visible:ring-[var(--ring)]` on all interactive |
| **Keyboard Nav** | `Tab` order matches visual; `Escape` closes modals/dropdowns |
| **ARIA** | `role="dialog"` on Modal, `aria-expanded` on Dropdown, `aria-live` on toasts |
| **Screen Readers** | `sr-only` labels on icon buttons; semantic HTML (`<nav>`, `<main>`, `<aside>`) |
| **Reduced Motion** | `@media (prefers-reduced-motion)` disables animations |

---

## 7. Responsive Breakpoints

| Breakpoint | Class | Min Width | Usage |
|------------|-------|-----------|-------|
| `sm` | `sm:` | 640px | Tablet portrait |
| `md` | `md:` | 768px | Tablet landscape |
| `lg` | `lg:` | 1024px | Desktop |
| `xl` | `xl:` | 1280px | Wide desktop |
| `2xl` | `2xl:` | 1536px | Ultra-wide |

**Sidebar Behavior:**
- **Portal**: Collapses to 72px at `< lg`, drawer on mobile
- **Admin**: Collapses to 80px at `< xl`, drawer on mobile
- **Marketing**: Stacked mobile nav, hamburger menu

---

## 8. Theming & Dark Mode

```tsx
// Theme provider: next-themes (attribute="class")
// Toggle: localStorage 'theme' + system preference
// CSS: .dark class on <html> triggers dark tokens
// CopilotKit: data-cpki-theme="light|dark" synced
```

**Forced Light Mode Areas:**
- Marketing pages (brand consistency)
- Public checkout (trust signals)
- Email templates (client compatibility)

---

## 9. Animation & Motion

| Animation | Duration | Easing | Usage |
|-----------|----------|--------|-------|
| **Fade In** | 150ms | `ease-out` | Modals, toasts, dropdowns |
| **Slide Up** | 200ms | `ease-out` | Drawers, sheets, mobile nav |
| **Scale** | 100ms | `ease-out` | Button press, card hover |
| **Spin** | 600ms | `linear` | Loading spinners |
| **Progress** | 300ms | `ease-in-out` | Progress bars, KPI counters |

**CopilotKit Gradient Shift:** 8s infinite linear gradient animation on marketing hero.

---

## 10. Component Usage Rules

| Rule | Enforcement |
|------|-------------|
| **No inline styles** | Use Tailwind classes or CSS variables |
| **No hardcoded colors** | Use `bg-[var(--primary)]`, `text-[var(--foreground)]` |
| **No mock data in UI** | All data from Server Components or API routes |
| **Server Components by default** | `'use client'` only for interactivity |
| **Typed API contracts** | Zod schemas shared via `@/lib/validators` |
| **Consistent spacing** | Use `space-y-*`, `gap-*`, `p-*` scale |
| **Semantic HTML** | `<button>` for actions, `<a>` for navigation |

---

## 11. Migration Checklist (Legacy → Design System)

- [ ] Replace all `bg-gray-100` → `bg-[var(--muted)]`
- [ ] Replace all `text-gray-900` → `text-[var(--foreground)]`
- [ ] Replace all `border-gray-200` → `border-[var(--border)]`
- [ ] Replace custom Button classes → `<Button variant="...">`
- [ ] Replace custom Card divs → `<Card variant="...">`
- [ ] Replace manual tables → `<DataTable columns={...} data={...} />`
- [ ] Replace status colors → `<StatusBadge status={...} />`
- [ ] Add `data-cpki-design="workspace"` to all portal/admin layouts

---

*End of Design System Spec — See 02-PUBLIC-FRONTEND-SPEC.md for marketing implementation.*