---
name: Job Tracker
description: A mobile-first application tracker and follow-up calendar.
colors:
  primary: "#496580"
  blue: "#36516c"
  selected: "#e7eef5"
  canvas: "#f7f8fa"
  paper: "#ffffff"
  ink: "#242b36"
  muted: "#667085"
  line: "#e4e7ec"
  error: "#98444d"
  interview: "#28527f"
  tint: "#e4effb"
typography:
  title:
    fontFamily: '"Segoe UI", system-ui, sans-serif'
    fontSize: "36px"
    fontWeight: 700
    lineHeight: 1.16
    letterSpacing: "-0.03em"
  body:
    fontFamily: '"Segoe UI", system-ui, sans-serif'
    fontSize: "16px"
    lineHeight: 1.4
rounded:
  control: "10px"
  field: "11px"
  box: "15px"
  badge: "12px"
spacing:
  tools: "12px"
  cards: "14px"
  groups: "24px"
components:
  add:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "0 18px"
  picker:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 15px"
  search:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0 10px"
  day:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.blue}"
    rounded: "{rounded.control}"
    padding: "6px 0"
  nav:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.blue}"
    rounded: "{rounded.control}"
    padding: "0 16px"
  stage:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.interview}"
    rounded: "{rounded.badge}"
    padding: "0 9px"
  card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.box}"
    padding: "15px 10px 15px 18px"
---

# Design System: Job Tracker

## Overview

**Creative North Star: "The appointment book"**

Each date anchors a group of follow-ups. On wide screens the dates form a left rail. On smaller screens each date sits directly above its cards.

A pale blue selection connects the active view with its filters. White cards keep employer names, roles and next steps together.

**Key characteristics**

- Five selectable dates or stage totals
- Date headings with explicit overdue labels
- Initials separated from employer details by a fine rule

## Colors

Use slate blue for primary actions and deep blue for hover and selected text. Place charcoal text on white cards against a cool gray canvas. Use muted slate for supporting details.

Pair each stage label with its own tint. Applied uses gray, Interview blue, Exam sage, Offer amber and Rejected rose.

## Typography

Use Segoe UI with system fallbacks and tabular figures. On phones the title scales from 24px to 32px. Date headings step from 20px to 18px and employer names from 18px to 16px.

## Layout

Center the 92% wrapper at a maximum of 1040px. Applications use two columns. Follow-ups reserve 220px for the date rail. At 960px both views collapse to one column capped at 720px.

At 760px use 12px gutters, 10px card gaps and 19px between dates. Move navigation above the bottom safe area. At 380px put application search on its own line.

## Elevation & Depth

Separate cards with fine borders. Dialogs use a translucent charcoal backdrop without shadows. Disable transitions and animations for reduced motion.

## Shapes

Cards and the segmented selector share rounded corners that tighten to 13px on phones. Initials sit in a rounded square. Stage badges use compact rounded rectangles.

## Components

- **Calendar** shows the month on the first date and at month boundaries. Choosing a date filters upcoming entries from that day.
- **Applications** uses the same strip for counts above stage labels. Press a selected stage again to clear it.
- **Cards** put initials on the left and a details chevron on the right. Underline employer and task text on hover. Keep the native stage selector over its labeled badge.
- **Forms** use two columns above 760px. At 639px and below, show the editor and options as full-width bottom sheets.

## Do's and Don'ts

### Do:

- **Do** preserve the 44px stage control around its compact badge.
- **Do** show a 3px focus outline with a 2px offset.

### Don't:

- **Don't** repeat the applied date in follow-up cards.
- **Don't** rely on color alone to flag overdue dates.
