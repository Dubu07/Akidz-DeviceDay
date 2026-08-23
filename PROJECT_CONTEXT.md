# Akidz Device Day — Project Context

Last updated: 2026-08-23

## Current Product Goal

Use technology to move Akidz children from passive listening toward active Christian learning through team discussion, decisions, Scripture discovery, application and cooperation.

The first implementation is deliberately limited to one complete 45–60-minute theme: **Be Loyal**.

## Confirmed Operating Setup

- One Windows laptop runs the local application.
- One projector can use extended or duplicate display.
- One additional teacher is expected to act as host.
- Four team teachers use their phones as team controllers.
- Localhost testing requires the phones to join the same Wi-Fi or laptop hotspot.
- Public hosting will later allow teachers to use their own mobile data.

## Teams

- Yellow: 7 years old
- Blue: 8–9 years old
- Red: 10 years old
- Green: 11–12 years old

## Learning Framework

1. React
2. Experience
3. Discover
4. Apply
5. Unite

## First Session

**Theme:** Be Loyal

**Big idea:** A loyal friend stays, tells the truth with love, and helps you do what is right.

**Bible anchors:** David and Jonathan in 1 Samuel 18–20 and Proverbs 17:17.

**Activity sequence:**

- Loyal or Not? — hidden team votes
- The Loyalty Test — Kai and Noah story choices
- Jonathan’s Choice — Bible investigation and reconsideration
- Loyalty Under Pressure — age-specific application
- The Akidz Loyalty Code — cooperative contribution

## Version-One Roles

### Host

- Creates and starts a room
- Controls progression and answer visibility
- Awards points for open responses
- Completes and saves the session

### Team teacher

- Joins one assigned team
- Facilitates discussion
- Submits and revises the team answer while submissions are open

### Projector audience

- Sees session content, submission progress, revealed responses and results

## Current Technical Baseline

- Runtime: Node.js 22 or later
- Frontend: dependency-free HTML, CSS and browser JavaScript
- Local server: Node.js HTTP server
- Live synchronization: browser polling approximately every 1–1.2 seconds
- Local persistence: JSON file
- Windows launcher: batch files

The frontend, content model and domain rules are kept separate from the JSON persistence layer so hosting and persistence can be replaced later.

## Stored Data

- Session room and state
- Connected team claims
- Team submissions
- Points awarded
- Completed session results
- Cumulative colour-team totals

No child names, accounts or other personal information are stored.

## Deferred Until After the Local Pilot

- Cloudflare Workers deployment
- D1 persistence
- User accounts
- Session editor
- Additional themes
- Persistent child profiles
- Image uploads
- Badges and the Akidz shared world

## Refactoring Rule

Do not build a generalized authoring platform based on one theme. Run Be Loyal first, add a second theme, then refactor the patterns proven to be reusable.
