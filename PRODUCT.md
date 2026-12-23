# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and engineering managers screening software-developer internship and junior candidates in India and remote; hackathon and club peers; the occasional founder looking for a builder. They arrive from a resume link (veerbhadra-mahant.me) and give the page well under a minute before deciding to open a project repository or write.

## Product Purpose

Personal portfolio of Veerbhadra Mahant, a third-year B.E. Information Technology student at PCCOE Pune who ships full-stack and AI products. The site must make a reader believe, within seconds, that this person builds real systems with measurable results (load tests, test counts, endpoint counts), wins hackathons, and leads a 50-member technical team. Success: the reader opens a project repository or sends an email.

## Positioning

A builder whose projects carry numbers: 1,000 concurrent calls at p95 33 ms with zero errors, 54 endpoints over an 11-table row-level-security schema, 170+ unit tests with CI end-to-end, a live vessel relay that costs nothing when idle. Most student portfolios list tools; this one lists outcomes.

## Operating Context

Resume (D:\Bhadra Stuff\Documents\Resume\VeerbhadraMahant_Resume_1.pdf) is the single source of truth for content. The existing site is a React 19 + Vite SPA deployed at veerbhadra-mahant.me; it is replaced wholesale. A Content-Security-Policy meta in index.html restricts fonts and scripts to same-origin, so fonts must be self-hosted.

## Capabilities and Constraints

- Static front-end only; no backend. Contact is a mailto link and profile links (GitHub, LinkedIn, LeetCode).
- Resume PDF download stays available.
- The site must work with keyboard and reduced motion, and on a 390 px phone.
- Phone number is on the resume but is not published on the site.
- Design direction: illustrated screen-print poster palette taken from the owner's four illustrations (user-pinned).

## Brand Commitments

Name: Veerbhadra Mahant. Domain: veerbhadra-mahant.me. Four illustrations supplied by the owner (`src/assets/illustrations/`: flowers in the hero, campus in Experience, crown in Activities, glasses in Contact); no other images are invented.

## Evidence on Hand

Resume figures are the only claims allowed, plus the owner-supplied ML and computer vision skills group: BHSSYEN internship (two terms), four projects (Loanloop, Fee-nance, Matrusetu, Freightsight) with GitHub links, four achievements (Synapse 1.0 and AiMSA x GfG Web Sprint wins; Health-a-thon 2026 1st Runner-up; International Innovation Challenge 3.0 final), three leadership roles at MLSC and the International Relations Cell. No screenshots, demos, testimonials or live URLs of the projects were supplied; none may be fabricated.

## Product Principles

1. Numbers before adjectives: every project leads with its measured result.
2. Every claim traces to the resume.
3. Fast to scan, fast to leave: the repository and email links are never more than one click away.
4. One strong idea, executed quietly everywhere else.

## Accessibility & Inclusion

WCAG AA contrast, visible keyboard focus, reduced-motion respected, 44 px touch targets.
