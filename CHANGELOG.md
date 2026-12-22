# Changelog

All notable changes to **ClearLoad** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.9.3] - 2026-12-22

### Changed
- Updated `playwright` npm package and `mcr.microsoft.com/playwright` Docker base image from `1.66.0` to `1.66.1` (new bundled Chromium with upstream security fixes for the scanning engine).

> Note: `0.9.2` was bumped in code but never tagged/released, so `v0.9.3` is the first release since `v0.9.1` and also ships the `0.9.2` changes below.

## [0.9.2] - 2026-12-14

### Changed
- Updated `playwright` npm package and `mcr.microsoft.com/playwright` Docker base image from `1.65.2` to `1.66.0` (new bundled Chromium with upstream security fixes for the scanning engine).
- Updated `helmet` from `8.3.0` to `9.0.0` (major; verified CSP/HSTS headers and production `upgrade-insecure-requests` behavior unchanged).
- Updated `express-rate-limit` from `8.7.5` to `8.7.6`.

## [0.9.1] - 2026-12-11

### Changed
- Updated `playwright` and the `mcr.microsoft.com/playwright` Docker base image from `1.65.1` to `1.65.2` (includes upstream dependency advisory fixes).
- Updated `@fontsource/outfit` and `@fontsource/plus-jakarta-sans` from `5.3.0` to `5.3.1`.

## [0.9.0] - 2026-12-11

### Added
- **Cookie & Storage Value Inspection:**
  - Expandable value drawers on every row in the **Cookie & Storage Audit** table showing full cookie values (or storage previews), character length, cookie `Path`, one-click **Copy**, and an automatic **Decoded / Raw** toggle for URL-encoded and JSON values.
  - **Cookie & Storage Details** popup modal on the **Compliance Overview** tab when clicking any item in *Cookie Security & Policy*, *Marketing Cookies*, *Analytics Cookies*, or *Browser Storage*.
  - Plain-language hover tooltips for all cookie and storage fields (`Key / Name`, `Domain`, `Storage Type`, `Category`, `Expiration`, `Path`, `HttpOnly`, `Secure`, `SameSite`, and value metadata) across both the table and the popup modal.
  - Full cookie/storage values included in CSV exports and truncated values (up to 60 characters) included in printable PDF reports.
- **External Connection WHOIS & IP Lookups:**
  - Captures remote server IP addresses for outbound connections via Playwright (`response.serverAddr()`) with a fast DNS lookup fallback for unresolved third-party hosts.
  - Opt-in external **WHOIS** (`https://ip.me/whois/<domain>`) and **IP** (`https://ip.me/ip/<ip>`) lookup links powered by **ip.me (Proton AG)** on every third-party connection in both the **Outbound Network Connections** table and **Compliance Overview** diagnostics, clearly marked as external links.

## [0.8.2] - 2026-11-30

### Changed
- Updated `openid-client` dependency.

## [0.8.1] - 2026-11-24

### Changed
- Updated npm dependencies (`npm_and_yarn` dependency group).

## [0.8.0] - 2026-11-16

### Fixed
- Aligned the `playwright` npm package version with the `mcr.microsoft.com/playwright` Docker base image to prevent runtime browser executable mismatches.

### Added
- Automated Playwright npm/Docker image version alignment validation (`scripts/validate-playwright-image.js`) executed as part of `npm test` and CI.

## [0.7.9] - 2026-11-16

### Changed
- Updated Playwright Docker base image from `v1.65.0-noble` to `v1.65.1-noble` and updated `express-rate-limit`.

## [0.7.8] - 2026-11-14

### Changed
- Isolated scan workers and reduced idle memory footprint.

## [0.7.7] - 2026-11-13

### Changed
- Updated Playwright (`v1.65.0`) and npm dependencies.

## [0.7.6] - 2026-10-31

### Security
- Updated `body-parser` from `2.3.0` to `2.4.0`.

### Changed
- Updated Playwright Docker base image (`v1.64.1-noble`), npm dependencies, and GitHub Actions (`actions/checkout`, `actions/setup-node`, `docker/build-push-action`).
- Configured Dependabot for npm, Docker, and GitHub Actions.

### Fixed
- Fixed CI dictionary validation workflow trigger to target `master`.

## [0.7.5] - 2026-10-21

### Security
- Enforced patched Node.js runtime versions in `package.json` `engines`, upgraded Docker runtime, and patched vulnerable transitive dependencies (`qs`).

## [0.7.4] - 2026-08-29

### Added
- Added privacy perspective reference link explaining why third-party connections and IP leakage matter alongside cookies.

### Changed
- Updated `ip-address` dependency.

## [0.7.3] - 2026-07-29

### Security
- Updated `body-parser` dependency.

## [0.7.2] - 2026-07-18

### Fixed
- Made the Playwright `User-Agent` dynamic to match the host OS and Chromium engine version, resolving false-positive WAF blocks.

### Added
- Added `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, GitHub issue templates, and pull request template.
- Expanded `README.md` with OIDC/SSO documentation, updated privacy statement, dynamic GHCR/release badges, and open-source credits.

## [0.7.1] - 2026-07-14

### Added
- Added GitHub Container Registry (GHCR) publishing alongside Docker Hub in the release workflow.

### Fixed
- Resolved CodeQL security alerts.
- Disabled provenance and SBOM attestations on image pushes to remove `unknown/unknown` architecture listings.

## [0.7.0] - 2026-07-12

### Changed
- Migrated repository and CI/CD workflows to GitHub Actions using native `linux/amd64` and `linux/arm64` runners (`ubuntu-24.04-arm`) and Node.js 24-compatible actions.

## [0.6.0] - 2026-07-05

### Added
- Multi-arch `linux/arm64` Docker image support.
- Optional OpenID Connect (OIDC/SSO) authentication (tested with Authentik) using stateless signed session cookies (`cookie-session`).
- Visual sitemap link graph on multi-page crawl reports.

### Fixed
- Fixed crawl link extraction and hardened server routing.
- Built container architectures sequentially in CI to prevent runner out-of-memory kills.

## [0.5.0] - 2026-06-14

### Added
- Printable PDF report generation and CSV export for cookies/storage, outbound connections, compliance diagnostics, and multi-page crawl summaries.
- Updated `run.ps1` Windows startup script.

## [0.4.0] - 2026-06-13

### Added
- Multi-page website crawling with `robots.txt` parsing, `sitemap.xml` discovery, and link following.
- Stateless API security guard (`apiSecurityGuard`), rate limiting, and global concurrency control.
- Master-Detail sidebar layout for GDPR & ePrivacy compliance diagnostics.

## [0.3.2] - 2026-06-11

### Fixed
- Fixed CI/CD pipeline and Playwright sandboxing configuration.

## [0.3.1] - 2026-06-08

### Added
- Scan timeout guard, structured startup/request logging, and runtime stats.

### Changed
- Upgraded Docker base image and npm dependencies, and hardened logging and CI image tagging.

## [0.2.0] - 2026-06-07

### Added
- Support for scanning full URLs (subfolders, paths, and specific files) rather than root domains only.

### Security
- Hardened SSRF protection and improved privacy-extension compatibility.

## [0.1.1] - 2026-06-05

### Added
- `TRUST_PROXY` support and live demo link in `README.md`.

### Security
- Hardened localhost detection, configuration handling, and cache policy.

## [0.1.0] - 2026-06-04

### Added
- Initial release of ClearLoad: stateless Playwright-based pre-consent privacy, cookie, browser storage, embedded widget, third-party connection, and SSL/TLS compliance auditor with self-hosted UI assets and crowdsourced dictionaries.

[Unreleased]: https://github.com/nichu42/clearload/compare/v0.9.2...HEAD
[0.9.2]: https://github.com/nichu42/clearload/compare/v0.9.1...v0.9.2
[0.9.1]: https://github.com/nichu42/clearload/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/nichu42/clearload/compare/v0.8.2...v0.9.0
[0.8.2]: https://github.com/nichu42/clearload/compare/v0.8.1...v0.8.2
[0.8.1]: https://github.com/nichu42/clearload/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/nichu42/clearload/compare/v0.7.9...v0.8.0
[0.7.9]: https://github.com/nichu42/clearload/compare/v0.7.8...v0.7.9
[0.7.8]: https://github.com/nichu42/clearload/compare/v0.7.7...v0.7.8
[0.7.7]: https://github.com/nichu42/clearload/compare/v0.7.6...v0.7.7
[0.7.6]: https://github.com/nichu42/clearload/compare/v0.7.5...v0.7.6
[0.7.5]: https://github.com/nichu42/clearload/compare/v0.7.4...v0.7.5
[0.7.4]: https://github.com/nichu42/clearload/compare/v0.7.3...v0.7.4
[0.7.3]: https://github.com/nichu42/clearload/compare/v0.7.2...v0.7.3
[0.7.2]: https://github.com/nichu42/clearload/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/nichu42/clearload/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/nichu42/clearload/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/nichu42/clearload/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/nichu42/clearload/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/nichu42/clearload/compare/v0.3.2...v0.4.0
[0.3.2]: https://github.com/nichu42/clearload/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/nichu42/clearload/compare/v0.2.0...v0.3.1
[0.2.0]: https://github.com/nichu42/clearload/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/nichu42/clearload/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/nichu42/clearload/releases/tag/v0.1.0
