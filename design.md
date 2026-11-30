# Signova — Design System & UI/UX Rules

> **A New Way to Connect.**  
> Human-Centered Editorial Futurism

| Document | Value |
|---|---|
| Version | 1.0 |
| Product baseline | Signova PRD v1.2 |
| Platform | Desktop-first responsive web |
| Interface language | Bahasa Indonesia |
| Scope | Public website, application, validator and administrator |
| Audience | Designers, frontend developers, coding agents and reviewers |

## 1. Purpose and authority

This document is the persistent visual and interaction contract for Signova. Read it before creating or modifying any UI. It is not a prompt to rebuild the application.

- `PRD.md` defines product functionality, scope, roles and business requirements.
- `design.md` defines visual identity, component conventions and interaction quality.
- The approved Figma Make design and its actual exported assets are the reference for screen-specific composition and visual fidelity.
- Accessibility, privacy, truthful AI representation and functional usability take precedence over decorative fidelity.
- If the approved design conflicts with this document, report the discrepancy; do not silently redesign or introduce a parallel design system. Resolve it with the team and update the shared tokens/document when approved.
- Preserve existing working features and approved screens. Changes to one module must not unintentionally change another.

**Normative language:** MUST / MUST NOT are mandatory. SHOULD indicates a default that may be changed with a documented reason. MAY indicates an optional treatment.

The visual direction and palette below derive from the Figma Make master prompt for PRD v1.2. Numeric spacing, component dimensions, breakpoints and implementation tokens are proposed engineering defaults, not measurements extracted from the final Figma project. Reconcile them with approved screens before freezing the production tokens.

## 2. Product and brand principles

- Product: **Signova**. Tagline: **A New Way to Connect.**
- Positioning: AI-Powered Sign Language Communication, Discovery & Learning Platform.
- Language: Bahasa Isyarat Indonesia (BISINDO) in general, throughout Indonesia; no priority city or compulsory regional preference.
- Four connected modules: Communicate, Coach, Lens and Community.
- Signova is assistive technology, not a substitute for a professional sign language interpreter.
- Design for autonomy, equal participation, dignity, trust, clarity and accessibility.
- Do not depict Deaf people as helpless or use pity-based messaging. Do not require disability disclosure.

## 3. Creative direction

**Human-Centered Editorial Futurism** combines editorial minimalism, Swiss-inspired grid discipline, expressive serif headlines, warm ivory surfaces, black-and-white human photography and restrained pastel accents.

The supplied Mindly reference informs the atmosphere and composition, not the brand, logo, copy or functionality. Signova must have its own identity.

| Surface | Direction |
|---|---|
| Public landing and marketing | Art-directed, expressive, photographic, editorial |
| Dashboard and onboarding | Welcoming, restrained, action-oriented |
| Communicate, Coach and Lens workspaces | Practical, compact, video/camera-first |
| Community | Clear multi-step workflows, trustworthy feedback |
| Validator and admin | Structured, efficient, neutral, data-oriented |

Do not force one page template onto every module. Maintain consistency through typography, tokens, component behavior and hierarchy rather than repetitive layouts.

## 4. Color system

### 4.1 Core and semantic tokens

| Token | Hex | Purpose |
|---|---|---|
| `canvas` | `#F8F7F4` | Warm ivory page background |
| `surface` | `#FFFFFF` | Functional panels and forms |
| `ink` | `#141414` | Primary text, primary CTA |
| `ink-secondary` | `#343432` | Secondary text |
| `muted` | `#747470` | Decorative or supporting information; contrast check required |
| `border` | `#E7E5E0` | Subtle separators, nonessential boundaries |
| `communicate` | `#E5EAAE` | Soft lime module accent |
| `coach` | `#F6D8BE` | Soft peach module accent |
| `lens` | `#DCD3F4` | Soft lavender module accent |
| `community` | `#D6E5F5` | Soft sky module accent |
| `success` | `#16805B` | Success indicator |
| `warning` | `#A16207` | Warning indicator |
| `error` | `#B91C1C` | Error and destructive actions |

### 4.2 Usage rules

- MUST use ivory and white as dominant surfaces; deep black as the primary text/action color.
- Module accents are restrained highlights, not full-page color themes. Use dark text on pastel surfaces.
- Semantic status colors are independent of module accents. Every status needs a readable label, not color alone.
- Do not reintroduce the old cobalt-blue SaaS palette or generic blue-purple gradients.
- Muted text and subtle borders are not automatically accessible. For small essential text on ivory use `ink-secondary` or an approved darker token. For functional input boundaries and focus indicators use sufficiently contrasting colors (proposed `#858580` for essential boundaries, `#141414` for focus on light surfaces).
- Test contrast in actual foreground/background combinations, including hover, focus, disabled and overlays. Aim for WCAG 2.2 AA: 4.5:1 for normal text, 3:1 for large text and essential non-text UI boundaries/indicators where applicable.
- Do not introduce independent hard-coded colors in feature components. Use centralized semantic tokens.
- Dark mode is not a requirement of PRD v1.2; do not silently add a separate theme or a toggle without implementation and approval.

## 5. Typography

| Role | Font | Desktop size |
|---|---|---|
| Marketing hero | Instrument Serif, regular/italic | 76–100 px |
| Editorial section heading | Instrument Serif | 48–64 px |
| Application page title | Manrope | 28–36 px |
| Section heading | Manrope | 20–24 px |
| Body / form input | Manrope | 15–16 px |
| Labels / supporting copy | Manrope | 12–14 px |
| Room codes / technical identifiers | IBM Plex Mono, sparingly | 12–16 px |

- Use Instrument Serif for marketing and selected introductory headings only. Dense workspaces, forms, status messages and tables use Manrope.
- Marketing headings may combine regular and italic on separate lines; do not italicize essential controls.
- Proposed line heights: display 1.0–1.1, app headings 1.25–1.35, body 1.5–1.65, compact labels 1.4.
- Use semantic heading levels, not font size alone. One meaningful H1 per page.
- Avoid all-caps paragraphs and overly tight tracking. Preserve legibility of Indonesian copy.
- Use fluid type for marketing, not fixed huge sizes on mobile. Suggested hero `clamp(2.75rem, 6.5vw, 6.25rem)`; verify wrapping at 390 px.
- Load fonts once at the application level using the framework's font mechanism or approved local assets; provide sensible fallbacks. Do not ship unnecessary font weights.

## 6. Layout, spacing and geometry

These values are proposed implementation defaults. Match approved Figma screens where measured values exist.

| Token / pattern | Default |
|---|---|
| Spacing scale | 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96 px |
| Desktop content gutter | 32 px application / 48–64 px marketing |
| Tablet gutter | 24 px |
| Mobile gutter | 16 px |
| Marketing content max width | 1280 px |
| Desktop sidebar | 224–248 px |
| Application panel gap | 16–24 px |
| Marketing section gap | 64–96 px desktop, 40–64 px mobile |
| Control height | 44 px default; compact desktop 36–40 px where appropriate |
| Radius small | 6 px |
| Radius control | 8 px |
| Radius panel | 12 px |
| Radius media | 16 px |
| Radius pill | 9999 px, selected CTAs only |
| Border | 1 px |
| Subtle shadow | `0 4px 16px rgb(20 20 20 / 0.06)` |
| Floating marketing preview shadow | `0 12px 32px rgb(20 20 20 / 0.10)` |

- Use CSS Grid and Flexbox. Prefer natural content flow; absolute positioning is reserved for intentional marketing overlays or appropriate anchored controls.
- Marketing may use a 12-column desktop grid. Application workspaces may use flexible grids without forcing a rigid marketing max width.
- Keep camera, message and confirmation controls reachable on common laptop screens. Do not hard-lock panels to viewport height if content needs scrolling.
- Use flat sections and dividers when a card adds no value. Avoid card-in-card nesting.
- No decorative outer browser frame, device mockup, or glowing border around the whole application.

## 7. Component rules

| Component | Required treatment |
|---|---|
| Primary button | Deep black background, white text, one clear primary action per local task; pill on marketing, moderate radius in workspaces |
| Secondary button | Neutral outlined or quiet surface; visually subordinate |
| Tertiary action | Text/link style with visible hover and focus |
| Destructive action | Explicit label, semantic error color, confirmation when significant |
| Input / select | Persistent label, visible boundary, placeholder only as example, inline validation |
| Tabs / segmented control | Clear active state and keyboard navigation; do not use tabs for unrelated page navigation |
| Card / panel | White or neutral surface, thin border, restrained radius; avoid shadows unless depth is meaningful |
| Dialog | Clear title, description, primary/cancel actions, focus management, Escape behavior where appropriate |
| Status | Text plus icon or semantic color; no unexplained dots or arbitrary scores |
| Table | Readable headers, consistent alignment, filters, sorting/pagination only when useful; responsive alternative |
| Empty state | Explain why empty, offer relevant next action; no invented data |
| Toast | Concise action feedback, accessible announcement; persistent critical errors remain inline |
| Icons | Lucide, consistent stroke, typically 18–20 px; labels for unfamiliar actions, accessible names for icon-only controls |
| Video / camera | Consistent controls, natural colors, no cropping of essential hands/face, meaningful unavailable state |

All interactive controls MUST have a real action, navigation target, or clearly disabled/unavailable state with explanation. Do not leave decorative dead buttons.

Every interactive component must consider default, hover, focus-visible, active, disabled, loading and error states as applicable. Loading must not destroy layout or permit duplicate submissions.

## 8. Public landing page

### 8.1 Navigation and hero

- Minimal wordmark on left; Fitur, Cara Kerja, Kamus BISINDO, Tentang in the center; Masuk and black Mulai Sekarang CTA on right.
- Centered two-line headline: **Setiap isyarat,** / *sebuah koneksi.* using Instrument Serif regular and italic.
- Supporting copy: “Kenali bahasa isyarat, sampaikan pesan, dan temukan cara baru untuk berkomunikasi melalui teknologi yang lebih inklusif.”
- Primary CTA: “Mulai Berkomunikasi”; secondary: “Lihat Cara Kerja”. Connect them to real destinations.
- Large monochromatic portrait or natural human communication scene below the headline; use a clean photographic cutout where appropriate, not a small generic stock image in a card.
- Up to four purposeful floating previews: Communicate recognition, voice output, Lens visual search, Coach practice. Use restrained rotation, thin borders and subtle depth. Optional curved connector lines are decorative.
- Floating previews must not obscure important facial or hand details, text or interactive controls. Simplify or remove on narrow screens.
- If showing example predictions, label them as demonstration. No fake statistics, testimonials, partner logos or guarantees.

### 8.2 Rest of the page

Maintain editorial quality beyond the hero. Vary composition using full-width statements, asymmetric image/text sections and actual product previews.

| Section | Content direction |
|---|---|
| Purpose | Bahasa berbeda. Kesempatan berkomunikasi tetap sama. |
| Communicate | Isyarat menjadi pesan. Pesan menjadi percakapan. |
| Coach | Belajar melalui gerakan, berkembang melalui latihan. |
| Lens | Temukan makna di balik setiap isyarat. |
| Community | Bahasa tumbuh bersama komunitas. |
| How it works | Aktifkan kamera → Peragakan isyarat → Periksa hasil → Sampaikan pesan |
| Responsible AI | Teknologi yang membantu. Kendali tetap milikmu. |
| Final CTA | Percakapan berikutnya dimulai di sini. |
| Footer | Four modules, Bantuan, Tentang, Privasi, Ketentuan |

Dark closing section is optional; do not introduce a new visual theme. Avoid identical four-card feature grids by default.

## 9. Application shell and page patterns

### 9.1 Navigation

Use a compact persistent desktop shell with Ringkasan, Communicate, Coach, Lens, Community and Pengaturan; role-specific management links only when authorized. Optional Indonesian descriptions clarify module purpose. Use subtle active highlights, not large saturated blue blocks. Include wordmark, profile/guest status and help. Mobile navigation must be accessible and dismissible.

### 9.2 Authentication and dashboard

Auth may use a split layout: monochrome editorial photography and short serif statement on one side, functional form on the other. Preserve guest access, validation, password visibility, loading and error states. Regional preference is optional.

Dashboard prioritizes Mulai Berkomunikasi, Buat/Gabung Percakapan, Cari Isyarat, Lanjutkan Belajar, review schedule, bookmarks and contribution access. Use actual history where available; no fake KPIs, charts or counters. Provide useful new-user empty states.

### 9.3 Communicate — lime accent

- Desktop: large camera left; recognition, confirmation and Sentence Builder right. On mobile, stack in task order.
- Camera should show actual state: inactive dark surface, permission, live preview, tracking, capture and stop controls. Natural-color footage; optional real landmark overlay.
- Display current candidate, alternatives, model availability, context and confidence when available; provide confirm, correct, repeat and manual text fallback.
- Context options: Percakapan Umum, Pendidikan, Administrasi & Pelayanan Publik, Kesehatan, Transportasi, Perbelanjaan. Context never forces a prediction.
- Sentence Builder: distinguish raw tokens, editable tokens and suggested sentence; insert/delete/edit/reorder, undo/redo, clear, confirm, copy, speak and send. Provide keyboard alternatives to dragging.
- Require confirmation before speaking/sending AI-assisted messages. Do not alter user intent silently.
- Five input/output modes: Isyarat ke Teks, Isyarat ke Suara, Suara ke Teks, Teks ke Referensi Isyarat, Input Teks. Text-to-sign retrieves verified references, not unrestricted translation.
- Conversation: create/join, code/QR, waiting/connected/reconnecting states, one-device turn-taking, two-device message timeline, confirmed messages, ending and separate history consent. No permanent history by default.

### 9.4 Coach — peach accent

- Mature video-first learning, not childish gamification. Prioritize lesson, review and practice actions.
- Practice: reference video left, user camera right, integrated feedback; stack on mobile. Keep both video panels comparable and avoid cropping relevant movement.
- Show target vocabulary, variant/source when available, replay, practice/stop, retry and next lesson.
- Distinguish recognition feedback, tracking quality and validated motion feedback. Show hand shape/position/orientation/direction/sequence/body-relative position only when supported by actual validated analysis.
- Recommendations explain why a vocabulary item is suggested. Review schedule groups: Perlu Diulang Hari Ini, Akan Datang, Baru Dipelajari, Riwayat Pengulangan.
- Allow manual choice, skip/reschedule and history. Poor tracking is not proof of poor learning. Completion or confidence is not mastery.

### 9.5 Lens — lavender accent

- Video-first dictionary, text search and camera search as prominent modes: Cari dengan Kata / Cari dengan Isyarat.
- Default regional filter: **Semua Wilayah**. Category, alphabetical browsing and region filters are optional; never invent regional metadata.
- Visual search: camera, capture, processing, multiple candidate references, retry and text fallback.
- Candidate results: vocabulary, actual reference availability, model/similarity score only when available, source, optional region, compare, detail, bookmark and practice action.
- Support reference comparison without losing the search state. Vocabulary detail includes usage, variants, related entries and report action. Bookmarks have an honest empty state.
- Similarity is not semantic equivalence. No guaranteed answer or claim of open-vocabulary recognition.

### 9.6 Community — sky accent

- Contribution hub and structured status list, not a social feed.
- Steps: details → video selection/upload → technical quality check → review report → separate consent → submit for human validation.
- Show file name, size, preview, progress when real, replace/remove actions and recoverable upload errors.
- Technical report uses readable rows: format, resolution, duration, lighting, blur, frame continuity, landmark availability, missing landmark ratio, potential duplication. Show measured value only when available.
- Overall status: Lolos Pemeriksaan Teknis / Perlu Ditinjau / Disarankan Unggah Ulang / Pemeriksaan Gagal. Technical warnings do not automatically determine linguistic validity.
- Publication consent and optional training consent are independent, unchecked by default. Explain downstream use.
- Contribution details show video, source, optional region, technical report, status, validator notes and revision/resubmission history. Approval does not automatically update the active model.

### 9.7 Validator and administrator

Use neutral surfaces, structured data tables, compact filters, forms and video-first review. No decorative photography, floating UI or invented metrics.

Validator: queue, video/reference comparison, source/variant metadata, quality report, consent, notes, approve/reject/request revision and decision history. Human reviewers can override technical recommendations with documented reasoning.

Administrator: users/roles, vocabulary/variants, regions/categories, dataset sources/licenses/consent, model versions/coverage/evaluation, Coach references, reports and audit logs. Clearly show unknown or unevaluated information. UI visibility is not authorization; actual backend enforcement is required by PRD.

### 9.8 Settings and supporting pages

Structured profile, preferences, camera/microphone devices, accessibility, privacy, consent, security and logout. No GPS requirement. Help, About, Privacy, Terms and AI Limitations use the same brand; public information may use editorial typography. Do not invent affiliations or legal assurances.

## 10. Shared AI and media interaction system

Reuse the same camera, video player, permission, capture, status, candidate, confidence, error and privacy components across modules. Do not build four incompatible camera experiences.

| State | User-facing treatment |
|---|---|
| Camera inactive | Neutral dark preview, explanation and Aktifkan Kamera |
| Permission pending | Explain the browser prompt; avoid repeated requests |
| Permission denied / unavailable | Explain recovery and provide alternate input |
| Model loading | Honest loading indicator; no fake percentage |
| Model unavailable | Explicit message and manual/text fallback |
| Ready / capturing | Clear start/stop control and visible active indicator |
| No hand / poor tracking | Explain tracking issue, not user error |
| Candidate available | Label candidate, score if real, alternatives and confirmation |
| Low confidence / unknown | “Isyarat belum dikenali.” Retry or manual fallback |
| Processing | Accessible status, prevent duplicate operation |
| Reference unavailable | Labeled placeholder, no fabricated instructional media |
| Demo mode | Visible “Mode demonstrasi” label near results, no implication of live inference |

- Use natural-color camera and reference video. Monochrome is for marketing photography only.
- Preserve full relevant hand/face/body framing using appropriate aspect ratios and `object-fit: contain` for instructional/reference footage when needed. Do not stretch media.
- If preview is mirrored, ensure guidance and comparison remain unambiguous.
- Stop camera/microphone streams when no longer needed, including navigation/unmount. Do not automatically record or persist footage.
- Announce important status transitions accessibly; do not announce every frame or continuously changing score.
- Prototype fixtures and real services must remain separate. No hard-coded fake model percentages, validation results or user activity in production UI.

## 11. Photography, assets and iconography

Use high-quality monochromatic human photography with natural expressions, uncluttered backgrounds and respectful representation. Prefer Indonesian or diverse Southeast Asian subjects where appropriate. Never imply that a generated hand pose is verified BISINDO instruction.

- Preserve approved Signova wordmark/logo; no independent logo variants in feature branches.
- Use one coherent Lucide icon family. No emoji as primary interface icons.
- Keep local approved assets in the project asset directory; document source, license/permission and attribution. Do not hotlink arbitrary images.
- Use responsive images, meaningful alt text, and empty alt text for purely decorative assets.
- Use approved media and clearly labeled placeholders for unavailable reference videos. Captions or textual equivalents are needed where relevant.

## 12. Responsive behavior

| Reference viewport | Layout expectation |
|---|---|
| 1440 × 900 | Primary design target; full desktop workspace |
| 1280 px | Laptop; compact gutters, main controls visible |
| 768 px | Tablet; adapt navigation, stack panels when too narrow |
| 390 px | Mobile browser; vertical task flow, simplified editorial hero |

Reference viewport widths are test targets, not necessarily CSS breakpoints. Proposed breakpoints: 640, 768, 1024, 1280 px. Use content-driven layout changes.

- No native Android/iOS shell, status bar or artificial device frame.
- No page-level horizontal scrolling at supported widths. Wide tables may use explicitly bounded scroll regions or stacked detail views.
- At mobile width, simplify floating marketing previews, preserve headline/CTA and main photo. Do not simply scale the desktop layout.
- Camera and video workspaces stack in a logical reading and interaction order. Keep primary controls reachable without covering video or messages.
- Test long Indonesian text, wrapping labels, 200% text resize and reflow at narrow widths (including 320 CSS px where applicable).

## 13. Accessibility and motion

Target WCAG 2.2 AA; this target is not a claim of verified conformance.

- Semantic HTML, clear headings, landmarks, labels, accessible names and logical reading order.
- Full keyboard access, visible focus, no keyboard traps, focus restoration after dialogs, no focus obscured by sticky elements.
- Aim for 44 × 44 px touch targets; satisfy applicable WCAG minimum target size/spacing requirements. Provide accessible alternatives to drag-only interactions.
- Text and icons accompany meaningful status colors; captions or text accompany important sound.
- Inline form errors identify the field and recovery action; use accessible status announcements.
- Proposed motion durations: 120–180 ms for controls, 200–300 ms for panels. Prefer subtle opacity/transform transitions. No perpetual decorative animation, parallax requirement or automatic audio.
- Respect `prefers-reduced-motion`; remove nonessential motion and floating animations.
- Never delay access to a task for decorative animation.

## 14. UX writing and responsible AI

Use clear, respectful Bahasa Indonesia consistently. Keep English module names and technical terms where useful. Use action verbs: Mulai, Ulangi, Konfirmasi, Simpan, Lihat Referensi.

| Use | Avoid |
|---|---|
| Isyarat belum dikenali. | Gerakan Anda pasti salah. |
| Periksa kembali hasil pengenalan. | AI selalu benar. |
| Beberapa referensi yang mungkin sesuai. | Terjemahan dijamin akurat. |
| Analisis gerakan belum tersedia. | Anda telah menguasai BISINDO. |
| Variasi ini belum tersedia dalam model. | Seluruh BISINDO telah didukung. |
| Perlu ditinjau oleh validator. | AI telah memvalidasi bahasa isyarat. |

All AI outputs must distinguish candidates from confirmed messages. No universal BISINDO coverage claims. No forced geographic selection. No face identification. No camera recording by default. Permanent conversation history requires participant consent; publication and training consent are separate. Explain external processing when applicable.

The eight AI capabilities belong inside actual workflows, not eight unrelated navigation items. Do not add a generic chatbot or features outside PRD without approval.

## 15. Frontend implementation contract

Production stack follows PRD: Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui and Lucide. Do not assume the exported Figma Make framework or directory layout matches production; inspect it first.

- Define one centralized theme (CSS variables/Tailwind semantic tokens) and reuse existing approved components. Adapt shadcn primitives; do not allow default styling to override brand rules.
- Prefer semantic HTML, CSS Grid/Flexbox and component composition over screenshot-based layouts or absolute positioning.
- Separate feature logic, API services, model inference and demo fixtures from presentational components.
- Reuse shared camera/status/video components and design tokens. Avoid duplicated CSS and arbitrary one-off colors/radii/font sizes.
- Do not replace approved UI because of a backend change. Preserve states and integrate services behind stable component interfaces.
- Suggested organization (adapt to existing repository, do not restructure gratuitously):

```text
web/src/
  app/                 # Routes, layouts, global theme
  components/ui/       # Shared primitives
  components/shared/   # Camera, video, AI status, navigation
  features/            # Communicate, Coach, Lens, Community, etc.
  services/            # Real integrations
  lib/                 # Shared utilities
```

### 15.1 CSS token starter

Use this only if the project does not already have an approved token system. Merge into existing theme rather than creating competing variables. Values reflect sections 4–6; verify contrast and Figma fidelity.

```css
:root {
  --signova-canvas: #f8f7f4;
  --signova-surface: #ffffff;
  --signova-ink: #141414;
  --signova-ink-secondary: #343432;
  --signova-muted: #747470;
  --signova-border: #e7e5e0;
  --signova-control-border: #858580;
  --signova-focus: #141414;
  --signova-communicate: #e5eaae;
  --signova-coach: #f6d8be;
  --signova-lens: #dcd3f4;
  --signova-community: #d6e5f5;
  --signova-success: #16805b;
  --signova-warning: #a16207;
  --signova-error: #b91c1c;
  --signova-radius-sm: 6px;
  --signova-radius-control: 8px;
  --signova-radius-panel: 12px;
  --signova-radius-media: 16px;
  --signova-radius-pill: 9999px;
  --signova-shadow-subtle: 0 4px 16px rgb(20 20 20 / 0.06);
  --signova-shadow-floating: 0 12px 32px rgb(20 20 20 / 0.10);
}
```

Map these to existing semantic tokens such as background, foreground, primary, primary-foreground, border and ring. Font family variables must use the actual loaded fonts and compatible fallback stacks.

## 16. Anti-slop: non-negotiable exclusions

MUST NOT use generic blue-purple gradients, glowing orbs, random blobs, excessive glassmorphism, decorative robots, repetitive bento/card grids, universal pill shapes, gratuitous badges, fake statistics, fake testimonials, invented partner logos, meaningless charts, excessive shadows, oversized purposeless headings, excessive whitespace, default component-library appearance, lorem ipsum or inert controls.

Floating previews are allowed only as purposeful editorial storytelling. No floating decorative panels in operational workspaces. No generated sign language videos presented as verified references. No fake model or backend functionality.

## 17. Design review and merge checklist

Before submitting a UI pull request, the developer MUST:

- [ ] Read `PRD.md`, `design.md` and inspect the existing approved design/component system.
- [ ] Identify the affected routes, user roles and interaction states.
- [ ] Reuse existing tokens and components; document any justified new token.
- [ ] Preserve brand, navigation and unrelated working functionality.
- [ ] Render and inspect affected pages at 1440, 1280, 768 and 390 px.
- [ ] Compare screenshots with the approved Figma screen when available; fix meaningful differences.
- [ ] Check typography, spacing, alignment, content density, contrast and media framing.
- [ ] Check keyboard navigation, focus, accessible labels and reduced motion.
- [ ] Check loading, empty, error, permission, model unavailable and success states where applicable.
- [ ] Verify actual actions, form validation and cross-module navigation.
- [ ] Verify privacy/consent and honest demo/model states where relevant.
- [ ] Run applicable existing lint, typecheck, tests and build; report failures honestly.
- [ ] Include before/after screenshots, changes, tests, known limitations and deviations in the PR.

Do not claim visual fidelity, accessibility conformance or functional completeness without testing. If browser inspection or Figma access is unavailable, explicitly report that blocker.

## 18. Team and coding-agent workflow

1. Read the latest `PRD.md` and this file before touching UI.
2. Inspect existing code, tokens, approved screenshots and reusable components.
3. Plan the smallest necessary change; do not redesign unrelated pages.
4. Implement in a feature branch, keeping real and demonstration services distinct.
5. Render, compare, test and resolve discrepancies.
6. Submit a pull request using the checklist above.

Brand-level changes (palette, font families, logo, navigation architecture, shared component style) require team review. Update this file and centralized tokens together only after approval. Ordinary feature changes must not rewrite the design rules.

### Suggested design change record

| Date | Change | Reason | Approved by | Affected tokens/components |
|---|---|---|---|---|
| — | Initial design baseline | Figma Make editorial master prompt, PRD v1.2 | Pending team verification | Global design system |

## 19. Source and verification notes

- Source: uploaded Figma Make prompt, **SIGNOVA V1.2 — HUMAN-CENTERED EDITORIAL FUTURISM** (43 sections).
- Functional baseline: Signova PRD v1.2, general BISINDO scope.
- Visual reference: supplied Mindly editorial landing-page screenshot. Store the authorized reference and approved Signova screenshots in `design/` if useful; do not treat the reference brand as a Signova asset.
- The final rendered Figma Make project, exact exported design tokens, actual asset licenses, accessibility and browser behavior have not been inspected for this document. Proposed engineering defaults require reconciliation with the approved implementation.

**End of design contract.**
