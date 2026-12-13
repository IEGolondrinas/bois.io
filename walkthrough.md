# Security Summary

**Reviewed Files**: 63 (`server.js`, `index.html`, `package.json`, `.env.example`, `css/*.css`, `data/*.js`, `js/**/*.js`, `tools/build.py`, `tools/verify.py`)
**Issues Resolved**: 1

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Asset Access Guard Bypass | `server.js` | 136 | The `/public/assets` filter checked raw `req.path` before URL decoding and path normalization, allowing `%61istudio`, `./aistudio`, `//aistudio`, or `music/../aistudio` requests to reach private captures and `.md` telemetry reports. | Medium | Fixed | Added `classifyAssetRequest()` to iteratively decode percent-encoding, normalize POSIX paths against `ASSETS_ROOT`, and reject null bytes, backslashes, `..` escapes, any `aistudio` segment, and `.txt`/`.md` files before `express.static`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Server Headers & Static Boundaries | `server.js` | Disables `x-powered-by`, sets `X-Content-Type-Options: nosniff` and `Referrer-Policy: same-origin`, enables `dotfiles: 'deny'` on all static mounts, restricts bundle generation to `ROOT`-confined scripts listed in `index.html`, and blocks unmatched source/doc extensions with 404. |
| Secrets & Environment Isolation | `.env.example`, `server.js` | Zero hardcoded API keys, tokens, or credentials exist in client or server code; only `PORT` and `HOST` are read server-side. |
| Client Photo Album Storage | `js/24-camera-album.js` | Validates stored album images against a strict raster data-URI allowlist (`jpeg`, `png`, `webp` base64 under 450 KB), rejecting `javascript:` or `data:image/svg+xml` payloads, and HTML-escapes rendered fields via `camEsc()`. |
| Lore & Debug Panels | `js/36i-lore.js`, `js/37b-debug.js`, `js/37c-telemetry.js` | Lore note IDs are checked against `VALID_IDS`, dynamic strings are escaped via `esc()` or assigned with `textContent`/`.value`, and telemetry remains local-only with zero outbound network requests. |
| Save Backup Import/Export | `js/ui/backup.js` | Restricts imported `localStorage` keys to the `BK_KEYS` allowlist and sanitizes numeric ranges, exploration bitstrings (`2500` `0`/`1` chars), and photo payloads through `bkClean()`. |

## PoC Verification

### Encoded Path Access to Private Assets and Telemetry

#### Summary
| Field | Value |
|---|---|
| Issue Type | Path Normalization & URL-Encoding Guard Bypass |
| Impact | Medium |
| Affected File | `server.js:132-169` |
| Test Scenario | `GET /public/assets/%61istudio/bois-io-1796862554718_06380815.png`, `GET /public/assets/./aistudio/bois_telemetria_20261213_1212_b9e7edec.md`, `GET /public/assets/%2561istudio/bois-io-1796862554718_06380815.png`, `GET /public/assets/aistudio/bois_telemetria_20261213_1212_b9e7edec.%6dd`, and `GET /public/assets/%ZZ` |

#### How It Was Fixed
Before passing requests to `express.static(ASSETS_ROOT, assetStaticOpts)`, `server.js` now invokes `classifyAssetRequest(req.path)`, which rejects null bytes and backslashes, decodes percent-encoding up to 3 passes (returning `400 Bad request` on malformed sequences), normalizes dot segments, confirms confinement within `ASSETS_ROOT`, and blocks any path containing an `aistudio` segment or ending in `.txt`/`.md`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `GET /public/assets/%61istudio/bois-io-1796862554718_06380815.png` enters the `/public/assets` middleware at `server.js:159` with `req.path = '/%61istudio/bois-io-1796862554718_06380815.png'`. | Request enters guard middleware |
| 2 | `classifyAssetRequest(req.path)` (`server.js:134-154`) decodes `%61` to `a`, normalizes `stripped = 'aistudio/...'`, resolves against `ASSETS_ROOT`, splits segments, and matches `seg.toLowerCase() === 'aistudio'` at `server.js:152`. | Classified as `'blocked'` |
| 3 | Middleware at `server.js:164-166` immediately responds with HTTP `404 Not found` without calling `next()` or reaching `express.static`. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Encoded, dot-segment, double-encoded, and traversal variants targeting `public/assets/aistudio/` or `.txt`/`.md` assets are now normalized and blocked with `404` (and malformed encodings with `400`) before static file resolution, verified by automated regression tests in `tests/bois_security_and_cleanup.test.mjs`.
