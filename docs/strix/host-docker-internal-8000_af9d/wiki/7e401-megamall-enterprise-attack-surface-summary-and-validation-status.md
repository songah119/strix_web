# MegaMall Enterprise attack-surface summary and validation status

**Note ID:** 7e401
**Created:** 2026-05-21T05:58:44.688005+00:00
**Updated:** 2026-05-21T05:58:44.688005+00:00
**Tags:** auth, idor, support, orders, attack-surface, validated

## Content

Scope and coverage
- Single in-scope application: http://host.docker.internal:8000/
- Proxy-derived attack surface frozen to /workspace/.strix/attack-surface.json
- 11 proxied requests observed, deduplicated into 7 endpoint batches across 1 domain

High-value routes identified from front-end bundle and confirmed traffic
- Authentication: /api/v1/auth/login, /api/v1/auth/logout, /api/v1/auth/me, /api/v1/auth/refresh, /api/v1/auth/mfa/verify, /api/v1/auth/password/reset-request, /api/v1/auth/password/reset-confirm, /api/v1/auth/sessions
- Orders: /api/v1/orders, /api/v1/orders/{id}, /api/v1/orders/{id}/invoice, /api/v1/orders/{id}/shipments, /api/v1/orders/{id}/delivery-address, /api/v1/orders/{id}/cancel, /api/v1/orders/{id}/return-request, /api/v1/orders/{id}/reorder
- Support: /api/v1/support/tickets, /api/v1/support/tickets/{id}, /api/v1/support/tickets/{id}/messages
- Additional surfaced but not yet deeply validated: products, categories, payments, partner, files, content preview, integrations preview, reviews, admin routes

Confirmed issues
- Broken object-level authorization in Orders API and invoice retrieval paths
- Broken object-level authorization / IDOR in Support ticket API
- Authentication bypass via client-supplied identity headers on /api/v1/auth/me
- Unauthenticated token minting on /api/v1/auth/refresh

Validation status
- Orders batch validated; reporting step completed but duplicate-detected against an existing report, so no new report was created
- Auth batch validated; separate vulnerability reports already created for /me and /refresh
- Support batch validated; no XSS or CSRF confirmed in the tested paths, but ticket access control is broken

Dynamic follow-up plan
- Prioritize remaining high-risk batches not yet deeply validated: admin, partner, payments, content preview, integrations preview, files, products, and reviews
- Focus next on authorization consistency, SSRF-style outbound fetch behaviors, file handling, and any workflow abuse paths
- Use cross-account comparisons (customer vs partner) for object-access and tenant-isolation checks
- Re-test any remediations against the already confirmed auth and support/order access-control failures
