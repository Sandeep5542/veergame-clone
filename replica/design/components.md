# VeerGame Clone — Component Specifications

All components built from design tokens in `tokens.json` / `tokens.css`. Uses Radix UI primitives where applicable for accessibility.

---

## Button

**Variants:** primary, secondary, ghost, danger, success, outline
**Sizes:** sm (32px), md (40px), lg (48px), xl (56px)
**States:** default, hover, active, focus-visible (2px ring, accent), disabled, loading

| Property | Token |
|----------|-------|
| Background (primary) | `accent.base` |
| Background (secondary) | `surface.base` |
| Background (ghost) | transparent |
| Background (danger) | `danger.base` |
| Background (success) | `success.base` |
| Background (outline) | transparent |
| Text (primary) | `accent.onAccent` |
| Text (secondary) | `text.primary` |
| Text (ghost) | `accent.base` |
| Text (danger) | `danger.onDanger` |
| Text (success) | `success.onSuccess` |
| Text (outline) | `accent.base` |
| Border (outline) | `accent.base` |
| Radius | `button` (1.06667rem / 17px) |
| Font | `sm` / semibold (600) |
| Padding | `comp-sm` horizontal, `comp-xs` vertical |
| Gap (icon) | `comp-xs` |
| Transition | `base` duration, `ease-out` |

**A11y:** Real `<button>`, visible focus ring, loading keeps label for screen readers (`aria-busy`), disabled removes from tab order.
**Used on:** S01-S50 (all screens)

---

## Input / PasswordInput / OTPInput

**Variants:** default, error, success, disabled
**Sizes:** sm (32px), md (40px), lg (48px)
**States:** default, hover, focus, error, disabled, filled

| Property | Token |
|----------|-------|
| Background | `surface.base` |
| Border (default) | `border.input` |
| Border (focus) | `border.focus` |
| Border (error) | `danger.base` |
| Border (success) | `success.base` |
| Text | `text.primary` |
| Placeholder | `text.tertiary` |
| Radius | `md` (4px) |
| Font | `base` / normal (400) |
| Padding | `input-padding-h` horizontal, `input-padding-v` vertical |
| Height | `input-md` (40px) |
| Transition | `fast` duration |

**A11y:** Real `<input>`, associated `<label>`, `aria-invalid` on error, `aria-describedby` for helper/error text, visible focus ring.
**Used on:** S02, S03, S04, S07, S09, S31, S32, S33

---

## OtpGrab / OtpGrabAppeal

**Variants:** auto-detect (reads SMS), manual entry
**States:** waiting, verified, expired, error

| Property | Token |
|----------|-------|
| Container | `surface.base` |
| Border | `border.default` |
| Input (per digit) | `input` styles |
| Focus ring | `border.focus` |
| Success state | `success.subtle` bg, `success.base` border |
| Error state | `danger.subtle` bg, `danger.base` border |
| Timer text | `text.tertiary` |
| Resend button | `ghost` variant, `sm` size |

**A11y:** `autocomplete="one-time-code"`, `aria-live="polite"` for auto-detect status, keyboard navigable between digits.
**Used on:** S02, S03, S07, S09

---

## NavBar (Bottom Tab Bar)

**Variants:** 4-5 tabs (Home, Games, Wallet, Promotions, Profile)
**States:** active, inactive, badge (notification count)

| Property | Token |
|----------|-------|
| Background | `bg.base` |
| Border top | `border.hairline` |
| Active icon/text | `accent.base` |
| Inactive icon/text | `text.tertiary` |
| Badge | `danger.base` bg, `text.inverse` text |
| Height | `action-bar-height` (50px) |
| Icon size | `btn-icon-size-md` (20px) |
| Font | `xs` / medium (500) |
| Safe area | `safe-area-inset-bottom` |

**A11y:** `<nav>` with `aria-label="Main navigation"`, each tab is `<button role="tab">`, `aria-selected`, `aria-controls` panel.
**Used on:** All user screens (S01-S42)

---

## GameCard

**Variants:** grid (default), list, featured
**States:** default, maintenance (disabled), hot badge, new badge, pressed

| Property | Token |
|----------|-------|
| Background | `surface.base` |
| Border | `border.default` |
| Radius | `card` (8.53px) |
| Image/Icon | aspect-ratio 1:1, object-fit cover |
| Title | `text.primary`, `lgM` (16px semibold) |
| Subtitle | `text.secondary`, `sm` (12px) |
| Badge (hot) | `danger.base` bg, `text.inverse` |
| Badge (new) | `info.base` bg, `text.inverse` |
| Badge (maintenance) | `warning.base` bg, `text.onWarning` |
| Shadow | `card` |
| Pressed | `active` opacity 0.6, scale 0.98 |
| Gap | `card-gap` (8.53px) |
| Padding | `card-padding` (13.87px) |

**A11y:** `<article>`, `<button>` for whole card, `aria-disabled` for maintenance, badges as `<span aria-label="Hot">`.
**Used on:** S12 (Game Lobby)

---

## BetPanel

**Variants:** quick-pick, manual, multi-bet
**States:** idle, selecting, confirming, locked (betting closed), settled (won/lost)

| Property | Token |
|----------|-------|
| Background | `surface.base` |
| Border | `border.default` |
| Radius | `card` |
| Number grid | 4px gap, `btn-sm` (32px) per cell |
| Selected number | `accent.base` bg, `accent.onAccent` text |
| Number border (hover) | `border.focus` |
| Bet type tabs | `segmented` control |
| Amount input | `input-lg` (48px), `price` font |
| Quick amounts | `ghost` buttons, `sm` |
| Confirm button | `primary`, `lg`, full width |
| Locked state | `disabled` opacity, `text.tertiary` |
| Won result | `success.subtle` bg, `success.base` border |
| Lost result | `danger.subtle` bg, `danger.base` border |

**A11y:** Number grid as `<fieldset>` with `<legend>`, each number `<button role="gridcell">`, `aria-pressed`, live region for countdown timer.
**Used on:** S13-S20 (All game play screens)

---

## TransactionRow

**Variants:** deposit, withdraw, bet, win, commission, rebate, interest, bonus, refund
**States:** pending, success, failed, cancelled, expired

| Property | Token |
|----------|-------|
| Background | `surface.base` |
| Border bottom | `border.hairline` |
| Icon | per type (deposit=down, withdraw=up, bet=game, win=trophy, etc.) |
| Icon color | `accent.base` (credit), `danger.base` (debit), `text.tertiary` (neutral) |
| Type label | `text.primary`, `sm` |
| Status badge | `success.subtle`/`success.base` (success), `warning.subtle`/`warning.base` (pending), `danger.subtle`/`danger.base` (failed) |
| Amount | `price` font, `lgM`, `accent.base` (credit), `danger.base` (debit) |
| Time | `text.tertiary`, `xs` |
| Reference/UTR | `text.tertiary`, `xs`, `mono` font |
| Padding | `comp-md` vertical, `comp-lg` horizontal |

**A11y:** `<tr>` in `<table>`, status as `<span aria-label="Status: success">`, amounts announced correctly for screen readers.
**Used on:** S08, S10, S11, S21, S23

---

## Modal / Dialog

**Variants:** default, full-screen (mobile), bottom-sheet, confirmation, form
**States:** closed, opening, open, closing

| Property | Token |
|----------|-------|
| Backdrop | `overlay.backdrop` |
| Container | `overlay.modal` |
| Border | `border.default` |
| Radius | `modal` (4.27px) |
| Max width | `modal-max-width` (132px / 8.26667rem) |
| Padding | `modal-padding` (4.27px) |
| Shadow | `modal` |
| Title | `text.primary`, `xl` (20px semibold) |
| Close button | `ghost`, `sm`, top-right |
| Focus trap | Required |
| Close on Escape | Yes |
| Close on backdrop click | Configurable |

**A11y:** Radix Dialog, `role="dialog"`, `aria-modal="true"`, `aria-labelledby="title"`, focus trap, restores focus on close.
**Used on:** All screens (deposit confirm, withdraw confirm, bet confirm, settings, KYC appeal, etc.)

---

## Toast / NotifyBanner

**Variants:** success, error, warning, info, loading
**States:** entering, visible, exiting

| Property | Token |
|----------|-------|
| Background | `surface.base` |
| Border | `border.default` |
| Radius | `toast-border-radius` (5.12px) |
| Max width | `toast-max-width` (140.8px) |
| Padding | `toast-padding` (16px 13.33px) |
| Icon | per variant (check-circle, alert-circle, alert-triangle, info) |
| Icon color | variant color base |
| Title | `text.primary`, `sm` semibold |
| Message | `text.secondary`, `xs` |
| Action button | `ghost`, `xs` |
| Shadow | `elevated` |
| Animation | slide-up + fade, `fast` duration, `spring` easing |

**A11y:** `role="status"` (success/info), `role="alert"` (error/warning), `aria-live="polite"`, auto-dismiss after 4s (configurable), pause on hover.
**Used on:** Global (all screens)

---

## TabBar / SegmentedControl

**Variants:** 2-5 tabs, full-width or auto
**States:** active, inactive, disabled

| Property | Token |
|----------|-------|
| Background | `surface.base` |
| Border | `border.default` |
| Radius | `full` (pill) |
| Active tab | `accent.base` bg, `accent.onAccent` text |
| Inactive tab | transparent bg, `text.secondary` |
| Disabled tab | `disabled` opacity |
| Font | `sm` medium |
| Height | `btn-sm` (32px) |
| Gap | `1px` (hairline) |

**A11y:** `<div role="tablist">`, each `<button role="tab">`, `aria-selected`, `aria-controls`, keyboard arrows navigate.
**Used on:** S06, S11, S22, S26, S27

---

## DatePicker / PickDate

**Variants:** single date, date range, month picker
**States:** open, closed, selecting, disabled dates

| Property | Token |
|----------|-------|
| Trigger | `input` styles |
| Popover | `overlay.sheet`, `shadow-modal`, `radius-lg` |
| Header | `surface.base`, `border-bottom` |
| Day button | `ghost`, `sm`, `radius-md` |
| Today | `accent.base` border |
| Selected | `accent.base` bg, `accent.onAccent` |
| In range | `accent.subtle` bg |
| Disabled | `disabled` opacity |
| Weekday labels | `text.tertiary`, `xs` |
| Month/Year select | `select` styles |

**A11y:** `<dialog>` for popover, `role="grid"` for calendar, `aria-selected`, `aria-disabled`, keyboard nav (arrows, home/end, page up/down).
**Used on:** S11, S21

---

## BankCard / UpiCard / UsdtCard

**Variants:** display, edit, add-new
**States:** default, verified, unverified, default (primary), deleting

| Property | Token |
|----------|-------|
| Background | `surface.base` |
| Border | `border.default` |
| Radius | `card` |
| Verified badge | `success.base` |
| Default badge | `accent.base` |
| Icon | bank/upi/usdt logo |
| Masked account | `mono` font, `text.secondary` |
| Actions | `ghost` buttons, `xs` |
| Add new | `outline` variant, `lg`, dashed border |

**A11y:** `<article>`, masked account `aria-label="Account ending in 1234"`, delete button `aria-label="Remove bank account"`.
**Used on:** S07, S09

---

## VipBadge / LevelTag

**Variants:** each level (0-5+), compact, full
**States:** current, next, locked

| Property | Token |
|----------|-------|
| Background (current) | level color (gold/purple/teal/green) |
| Background (locked) | `surface.base` with `border.default` |
| Text (current) | `text.inverse` |
| Text (locked) | `text.tertiary` |
| Icon | crown/star per level |
| Radius | `full` (pill) or `xl` (12px) for full |
| Font | `sm` semibold |
| Progress ring | `accent.base` stroke, `stroke-dasharray` |

**A11y:** `<span role="img" aria-label="VIP Level 3 Gold">`, progress announced as percentage.
**Used on:** S05, S26, S27

---

## ProgressBar / CircularProgress

**Variants:** linear, circular, indeterminate
**States:** loading, value, complete, error

| Property | Token |
|----------|-------|
| Track | `border.default` |
| Fill (linear) | `accent.base` |
| Fill (circular) | `accent.base` stroke |
| Fill (success) | `success.base` |
| Fill (error) | `danger.base` |
| Radius (linear) | `full` |
| Stroke width (circular) | `4px` |
| Animation | `base` duration, `ease-out` |
| Label | `text.primary`, `xs`, centered |

**A11y:** `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-label`.
**Used on:** S07 (deposit progress), S26 (VIP progress), S28 (jackpot)

---

## QRCodeDisplay

**Variants:** UPI, USDT, Invite, Payment
**States:** loading, loaded, error

| Property | Token |
|----------|-------|
| Container | `surface.base`, `radius-lg`, `padding-lg` |
| QR code | high contrast, `text.inverse` on `text.primary` |
| Label | `text.secondary`, `sm` |
| Address/Amount | `mono` font, `text.primary`, `base` |
| Copy button | `ghost`, `sm` |
| Download button | `secondary`, `sm` |

**A11y:** `<figure>`, `<figcaption>` with address/amount, copy button `aria-label="Copy UPI ID"`.
**Used on:** S07 (UPI/USDT deposit), S09 (withdraw), S24 (invite)

---

## LoadingView / Skeleton

**Variants:** full-page, inline, card, list, button
**States:** loading, pulse, wave

| Property | Token |
|----------|-------|
| Base color | `surface.base` |
| Highlight | `border.default` |
| Animation | `pulse` 1.5s ease-in-out infinite, or `wave` 1.5s linear infinite |
| Border radius | matches component |
| Full page | centered spinner + `text.tertiary` "Loading..." |

**A11y:** `role="status"`, `aria-live="polite"`, `aria-label="Loading content"`.
**Used on:** All async screens

---

## EmptyState

**Variants:** illustration, icon, minimal
**States:** empty, error, no-permission, offline

| Property | Token |
|----------|-------|
| Container | centered, `padding-xl` |
| Illustration | Lucide/Phosphor icon, 64px, `text.tertiary` |
| Title | `text.primary`, `lgM` |
| Description | `text.secondary`, `base` |
| Action button | `primary`, `md` |
| Secondary action | `ghost`, `sm` |

**A11y:** `<section aria-labelledby="empty-title">`, illustration `aria-hidden="true"`.
**Used on:** S08, S10, S21, S23, S24, S25

---

## AnnouncementDialog

**Variants:** forced (dismissible after read), dismissible, force-popup (cannot dismiss)
**States:** shown, read, dismissed

| Property | Token |
|----------|-------|
| Background | `overlay.modal` |
| Border | `accent.base` (accent), `danger.base` (important) |
| Radius | `modal` |
| Max width | `modal-max-width` |
| Image | full width, aspect-ratio 16:9 |
| Title | `text.primary`, `xl` semibold |
| Content | `text.secondary`, `base` |
| Primary action | `primary`, `md` |
| Secondary action | `ghost`, `sm` |
| Close button | top-right, `ghost`, `sm` (hidden for force-popup) |

**A11y:** `role="dialog"`, `aria-modal="true"`, focus trap, `aria-describedby` content.
**Used on:** S01 (first visit), S05 (promo announcements)

---

## AgeGateDialog

**Variants:** 18+ verification
**States:** accepted, rejected

| Property | Token |
|----------|-------|
| Background | `overlay.modal` |
| Border | `warning.base` |
| Title | `text.primary`, `xl` semibold |
| Content | `text.secondary`, `base` |
| Accept button | `primary`, `md`, "I am 18+" |
| Reject button | `danger`, `md`, "Exit" |
| No dismiss | backdrop click/Escape disabled |

**A11y:** `role="alertdialog"`, `aria-modal="true"`, focus trap, auto-focus accept button.
**Used on:** S01 (first visit)

---

## DropdownMenu / Select

**Variants:** default, searchable, multi-select
**States:** closed, open, filtering, disabled

| Property | Token |
|----------|-------|
| Trigger | `input` styles (read-only) |
| Popover | `overlay.sheet`, `shadow-modal`, `radius-lg`, `max-h-60` |
| Option | `surface.base`, `padding-comp-md`, `text.primary` |
| Option hover | `accent.subtle` |
| Option selected | `accent.base` bg, `accent.onAccent` text, check icon |
| Option disabled | `disabled` opacity |
| Group label | `text.tertiary`, `xs`, uppercase, `padding-comp-sm` |
| Divider | `border.hairline` |
| Search input | `input-sm`, full width |

**A11y:** Radix Select, `role="listbox"`, `aria-activedescendant`, keyboard nav (arrows, home/end, type-ahead).
**Used on:** S07 (deposit method), S09 (withdraw method), S30 (language), S40

---

## Toggle / Switch

**Variants:** switch, checkbox-style
**States:** on, off, disabled, loading

| Property | Token |
|----------|-------|
| Track (off) | `border.default` |
| Track (on) | `accent.base` |
| Thumb | `bg.base` with `shadow-md` |
| Radius | `full` |
| Size | 36x20px (switch), 20x20px (checkbox) |
| Transition | `fast` duration |
| Disabled | `disabled` opacity |

**A11y:** `<button role="switch">`, `aria-checked`, `aria-disabled`, focus ring.
**Used on:** S30 (notifications), S33 (2FA), S40 (sound/vibration)

---

## Accordion / Collapse

**Variants:** single-open, multi-open
**States:** closed, opening, open, closing

| Property | Token |
|----------|-------|
| Container | `surface.base`, `border.default`, `radius-card` |
| Header | `padding-comp-lg`, `text.primary`, `lgM` |
| Chevron | `text.tertiary`, rotates `base` duration |
| Content | `padding-comp-lg`, `text.secondary`, `base` |
| Border between | `border.hairline` |

**A11y:** `<details>`/`<summary>` or Radix Accordion, `aria-expanded`, keyboard Enter/Space toggles.
**Used on:** S22 (promotion rules), S27 (Strong Box details), S30 (settings sections)

---

## Avatar / UserBadge

**Variants:** image, initials, icon
**Sizes:** xs (24px), sm (32px), md (40px), lg (48px), xl (64px)
**States:** default, online (green dot), offline

| Property | Token |
|----------|-------|
| Background (initials) | `accent.subtle` |
| Text (initials) | `accent.base` |
| Border | `2px solid bg.base` (for overlap) |
| Online indicator | `success.base`, `border-2 bg.base`, bottom-right |
| Radius | `full` |
| Font | `sm` semibold (initials) |

**A11y:** `role="img"`, `aria-label="User name"`, online status announced.
**Used on:** S05, S23, S24, S25, S30

---

## Badge / Tag

**Variants:** default, dot, outline, soft
**Colors:** neutral, accent, danger, success, warning, info, vip-gold, vip-purple, vip-teal, vip-green
**Sizes:** sm, md

| Property | Token |
|----------|-------|
| Background (default) | color base |
| Background (soft) | color subtle |
| Background (outline) | transparent, border color base |
| Text (default) | color on |
| Text (soft/outline) | color base |
| Radius | `full` |
| Font | `xs` medium |
| Padding | `comp-xs` horizontal, `1px` vertical |
| Dot size | `6px` (dot variant) |

**A11y:** `<span>`, `aria-label` if icon-only.
**Used on:** S12 (game badges), S22 (promo tags), S26 (VIP tags), S08/S10 (status badges)

---

## Tooltip / Popover

**Variants:** tooltip (hover/focus), popover (click)
**Positions:** top, bottom, left, right, with alignment
**States:** hidden, showing, visible, hiding

| Property | Token |
|----------|-------|
| Background | `text.inverse` (dark) |
| Text | `bg.base` |
| Radius | `md` (4px) |
| Padding | `comp-xs` `comp-sm` |
| Arrow | `6px` |
| Shadow | `lg` |
| Font | `xs` normal |
| Z-index | `tooltip` (600) / `popover` (400) |
| Delay | 200ms show, 100ms hide |

**A11y:** `role="tooltip"`, `aria-describedby` on trigger, keyboard focus shows tooltip.
**Used on:** S06 (balance info), S26 (VIP info), S07 (method info)

---

## Carousel / Swiper

**Variants:** auto-play, manual, snap, free
**States:** sliding, idle, dragging

| Property | Token |
|----------|-------|
| Container | overflow hidden |
| Slide | `width: 100%`, flex-shrink-0 |
| Gap | `comp-md` |
| Pagination dots | `border.default` (inactive), `accent.base` (active) |
| Navigation arrows | `ghost`, `md`, `overlay.sheet` bg |
| Auto-play interval | 5000ms |
| Pause on hover | Yes |

**A11y:** `role="region"`, `aria-roledescription="carousel"`, `aria-label`, previous/next buttons `aria-label`, pagination `aria-label="Slide X of Y"`.
**Used on:** S01 (banner), S22 (promo carousel), S28 (jackpot winners)

---

## Table (Data Table)

**Variants:** default, striped, bordered, hoverable
**States:** loading, empty, sorted, filtered

| Property | Token |
|----------|-------|
| Container | `surface.base`, `radius-card`, overflow hidden |
| Header | `bg.elevated`, `border-bottom`, `text.secondary`, `sm` semibold, uppercase |
| Row | `border-bottom` `border.hairline`, hover `bg.elevated` |
| Cell | `padding-comp-md` `comp-sm`, `text.primary`, `base` |
| Sorted header | `accent.base` text, icon rotated |
| Empty state | centered, `padding-xl`, `text.tertiary` |
| Sticky header | Yes |

**A11y:** `<table>`, `<thead>`, `<tbody>`, `<th scope="col">`, `aria-sort`, keyboard nav.
**Used on:** S11 (transactions), S23 (commission), S25 (team report), S44 (admin users)

---

## FormField (Wrapper)

**Variants:** default, inline, stacked
**States:** default, error, success, disabled

| Property | Token |
|----------|-------|
| Label | `text.primary`, `sm` medium, `margin-bottom: comp-xs` |
| Required marker | `danger.base` |
| Helper text | `text.tertiary`, `xs` |
| Error text | `danger.base`, `xs`, `margin-top: comp-xs` |
| Input wrapper | `relative` for icons |
| Leading icon | `text.tertiary`, absolute left |
| Trailing icon | `text.tertiary`, absolute right (toggle password, clear) |

**A11y:** `<label>` linked to input, `aria-describedby` helper/error, `aria-invalid` on error.
**Used on:** All forms (S02, S03, S07, S09, S30-S33)

---

## Stepper / ProgressSteps

**Variants:** horizontal, vertical
**States:** completed, current, pending, error

| Property | Token |
|----------|-------|
| Connector line | `border.default` (pending), `accent.base` (completed) |
| Step circle | `border.default` (pending), `accent.base` (completed), `danger.base` (error) |
| Step icon | check (completed), number (pending), X (error) |
| Step label | `text.primary` (current/completed), `text.tertiary` (pending) |
| Step description | `text.secondary`, `xs` |
| Radius | `full` (circle) |
| Gap | `comp-lg` |

**A11y:** `<ol>`, each `<li>`, `aria-current="step"` on current, connector `aria-hidden="true"`.
**Used on:** S07 (deposit steps), S09 (withdraw steps), S33 (2FA setup)

---

## NotificationBell / Inbox

**Variants:** bell icon with badge, full inbox drawer
**States:** unread count, empty, loading

| Property | Token |
|----------|-------|
| Bell icon | `text.primary`, `lg` |
| Badge | `danger.base`, `text.inverse`, `xs`, `radius-full`, min-w 18px |
| Drawer | `overlay.sheet`, `width: 100%`, `max-w-md`, `height: 100vh` |
| Header | `surface.base`, `border-bottom`, sticky |
| Item | `TransactionRow` variant |
| Mark all read | `ghost`, `sm` |
| Empty | `EmptyState` variant |

**A11y:** Button `aria-label="Notifications, 3 unread"`, drawer `role="dialog"`, `aria-label="Notifications"`.
**Used on:** S05, S34

---

## LanguageSelector

**Variants:** dropdown, bottom-sheet, modal
**States:** current, selecting

| Property | Token |
|----------|-------|
| Trigger | `ghost` button, `sm`, flag + native name |
| Option | flag + native name + english name |
| Current | `accent.base` checkmark |
| Search | `input-sm` for >10 languages |

**A11y:** `<select>` or Radix Select, `aria-label="Language"`, native names for screen readers.
**Used on:** S01, S40

---

## MaintenancePage

**Variants:** full-page, inline
**States:** scheduled, unscheduled

| Property | Token |
|----------|-------|
| Background | `bg.base` |
| Illustration | 120px, `text.tertiary` |
| Title | `text.primary`, `2xl` |
| Description | `text.secondary`, `base` |
| Countdown | `price` font, `3xl`, `accent.base` (if scheduled) |
| Retry button | `primary`, `lg` |

**A11y:** `role="alert"`, `aria-live="assertive"`, auto-refresh every 30s.
**Used on:** S42

---

## AdminLayout

**Variants:** sidebar (desktop), drawer (mobile)
**States:** collapsed, expanded, mobile-open

| Property | Token |
|----------|-------|
| Sidebar width | `16rem` (256px) expanded, `4rem` (64px) collapsed |
| Sidebar bg | `surface.base` |
| Sidebar border | `border.default` right |
| Header | `surface.base`, `border-bottom`, sticky |
| Nav item | `padding-comp-md`, `text.secondary` (inactive), `accent.base` (active) |
| Nav icon | `btn-icon-size-md` |
| Active indicator | `accent.base` left border `3px` |
| User menu | `Avatar` + dropdown |

**A11y:** `<nav aria-label="Admin navigation">`, `aria-expanded` on collapse button, keyboard nav.
**Used on:** S43-S50 (all admin screens)

---

## AdminTable (extends Table)

**Variants:** with actions, with selection, with filters
**Features:** bulk actions, column visibility, export, pagination

| Property | Token |
|----------|-------|
| Toolbar | `surface.base`, `border-bottom`, `padding-comp-md` |
| Search | `input-md`, placeholder "Search..." |
| Filter chips | `Badge` outline variant |
| Bulk action bar | `bg.elevated`, `border-top`, sticky bottom |
| Row selection | checkbox, `accent.base` accent |
| Action menu | `DropdownMenu` per row |

**A11y:** Table + toolbar `role="search"`, bulk actions `aria-label`, checkbox `aria-label="Select row"`.
**Used on:** S44, S45, S46, S47, S49

---

## AdminForm / SettingsPanel

**Variants:** card sections, tabs, accordion
**Features:** validation, dirty tracking, auto-save, confirm discard

| Property | Token |
|----------|-------|
| Section | `Card` variant, `padding-lg` |
| Section title | `text.primary`, `xl` semibold, `margin-bottom: comp-lg` |
| Field grid | 2-col desktop, 1-col mobile |
| Save bar | sticky bottom, `border-top`, `padding-comp-md`, `primary` + `secondary` |
| Discard confirmation | `Modal` confirm variant |

**A11y:** `<form>`, `<fieldset>` per section, `aria-invalid` on fields, save `type="submit"`.
**Used on:** S46, S47, S48, S50

---

## Chart / StatCard

**Variants:** line, area, bar, donut, stat
**States:** loading, empty, error

| Property | Token |
|----------|-------|
| Stat card | `Card` variant |
| Stat value | `price` font, `3xl`, `text.primary` |
| Stat label | `text.secondary`, `sm` |
| Stat trend | `success.base` (up), `danger.base` (down), `text.tertiary` (flat) |
| Chart colors | categorical palette from `vip` + `accent` + `info` + `warning` |
| Grid lines | `border.hairline` |
| Axis labels | `text.tertiary`, `xs` |
| Tooltip | `Tooltip` variant |

**A11y:** `role="img"`, `aria-label` with summary, data table alternative for screen readers.
**Used on:** S43 (dashboard), S26 (VIP progress), S23 (commission chart)

---

## Summary: Component Coverage

| Screen | Components Used |
|--------|-----------------|
| S01 Landing | NavBar, Carousel, GameCard, Button, LanguageSelector, AgeGateDialog, AnnouncementDialog |
| S02 Login | Input, PasswordInput, OtpGrab, Button, FormField, Link, AnnouncementDialog |
| S03 Register | Input, OtpGrab, Button, FormField, Select (country), Checkbox (terms) |
| S04 Forget Password | Input, OtpGrab, Button, FormField, Stepper |
| S05 Dashboard | NavBar, BalanceDisplay, GameCard, Carousel, NotificationBell, VipBadge, QuickActions |
| S06 Wallet | NavBar, BalanceDisplay, TabBar, Button, TransactionRow, Avatar |
| S07 Deposit | Stepper, RadioGroup (method), QRCodeDisplay, Input (amount), Button, FormField, Toast |
| S08 Deposit History | TabBar, TransactionRow, EmptyState, Pagination, DatePicker |
| S09 Withdraw | Stepper, Select (method), BankCard/UpiCard/UsdtCard, Input (amount), Button, FormField |
| S10 Withdraw History | TabBar, TransactionRow, EmptyState, Pagination |
| S11 Transactions | TabBar, TransactionRow, DatePicker, Select (filter), Table, EmptyState |
| S12 Game Lobby | NavBar, GameCard, TabBar (categories), Search, Badge (hot/new/maintenance) |
| S13-S20 Games | BetPanel, GameHeader (timer, issue), TransactionRow (recent), Toast, Modal (confirm) |
| S21 Game Records | Table, DatePicker, Select (game filter), EmptyState |
| S22 Promotions | Carousel, TabBar, Accordion, Badge, Button |
| S23 Commission | Table, Chart, TabBar (levels), DatePicker |
| S24 Invitation | QRCodeDisplay, Button (copy/share), Table (team), Avatar |
| S25 Team Report | Table, Select (level), DatePicker, Avatar, Badge |
| S26 VIP | VipBadge, ProgressBar, TabBar (rebate periods), Button (claim), Chart |
| S27 Strong Box | Accordion, ProgressBar, Button, StatCard |
| S28 Jackpot | StatCard, ProgressBar (countdown), Button, Carousel (winners) |
| S29 Turntable | Carousel (wheel), Button (spin), Toast (result) |
| S30 Settings | AdminLayout (user version), Accordion, FormField, Toggle, Select, Button |
| S31 Bind Phone | Input, OtpGrab, Button, FormField, Stepper |
| S32 Change Password | Input, PasswordInput, Button, FormField |
| S33 2FA | QRCodeDisplay, Input, Button, FormField, Stepper, Toggle |
| S34 Notifications | NotificationBell (drawer), TransactionRow variant, EmptyState |
| S35 Customer Service | Button (chat), Link (FAQ), Modal (chat widget) |
| S36 Activity | Accordion, Button (claim), Badge, Toast |
| S37 Sign-in | StatCard (calendar), Button (claim), Toast |
| S38 Recharge Coupon | Input, Button, Badge, EmptyState |
| S39 Redeem Gift | Input, Button, Toast |
| S40 Language | LanguageSelector, RadioGroup |
| S41 Download | Button, QRCodeDisplay (APK), Badge |
| S42 Maintenance | MaintenancePage |
| S43-S50 Admin | AdminLayout, AdminTable, AdminForm, Chart, StatCard, Modal, Badge, Select, DatePicker |

---

## Build Order (Primitives First)

1. **Tokens & CSS** ✓ (tokens.json, tokens.css, tailwind.config.ts)
2. **Primitives:** Button, Input, Badge, Avatar, Icon, Tooltip
3. **Form:** FormField, Select, DatePicker, Checkbox, RadioGroup, Toggle, Stepper
4. **Feedback:** Toast, Modal, LoadingView, EmptyState, AnnouncementDialog
5. **Navigation:** NavBar, TabBar, DropdownMenu, LanguageSelector, Breadcrumb
6. **Data Display:** Table, TransactionRow, StatCard, Chart, ProgressBar, Badge
7. **Game:** GameCard, BetPanel, GameHeader
8. **Wallet:** QRCodeDisplay, BankCard/UpiCard/UsdtCard, BalanceDisplay
9. **VIP/Promo:** VipBadge, StrongBox, Turntable, Jackpot
10. **Admin:** AdminLayout, AdminTable, AdminForm
11. **Pages** (assemble primitives into screens)

Each primitive built in isolation at `/design` route, screenshot captured, contrast verified.