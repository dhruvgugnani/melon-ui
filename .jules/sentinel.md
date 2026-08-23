## 2024-05-24 - [Command Injection and Path Traversal in CLI Component Installation]
**Vulnerability:**
1. The `getInstallCommand` in `cli/src/utils/package-manager.ts` returned a single concatenated string, and `cli/src/commands/add.ts` + `init.ts` passed it to `execa` with `{ shell: true }`. This allowed command injection if a malicious dependency name was retrieved from the registry.
2. In `cli/src/commands/add.ts`, `targetPath` for downloaded component files was created using `path.join(componentsDir, file.name)` without verifying the resulting path. This allowed an arbitrary file write (path traversal) vulnerability if the registry returned a malicious `file.name` like `../../../package.json`.

**Learning:**
The CLI downloads code directly from a remote API. If the registry endpoint is compromised or spoofed, it can send back malicious JSON payloads resulting in remote code execution or file overwrite on the developer's machine due to unsafe `execa` usage and unsafe file paths.

**Prevention:**
Always separate commands and arguments when using `execa` or child processes, never use `shell: true` with untrusted input, and place dependency specs after an option separator. Normalize output paths, verify containment with `path.relative`, and reject existing symlink path segments before saving files from external sources.
## 2026-08-23 - Prevent XSS in Next.js dangerouslySetInnerHTML
**Vulnerability:** Found `dangerouslySetInnerHTML` rendering dynamically generated HTML (syntax highlighting of user/database-provided code snippets) without sanitization in `ComponentShowcase.tsx`. This is a potential Cross-Site Scripting (XSS) vulnerability.
**Learning:** Standard `dompurify` can cause Server-Side Rendering (SSR) crashes in Next.js because the `window` object is undefined during the server build step.
**Prevention:** Always use the `isomorphic-dompurify` package in Next.js (or any SSR React environment) and wrap the HTML string with `DOMPurify.sanitize()` before passing it to `dangerouslySetInnerHTML`.
