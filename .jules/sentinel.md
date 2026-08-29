## 2024-05-24 - [Command Injection and Path Traversal in CLI Component Installation]
**Vulnerability:**
1. The `getInstallCommand` in `cli/src/utils/package-manager.ts` returned a single concatenated string, and `cli/src/commands/add.ts` + `init.ts` passed it to `execa` with `{ shell: true }`. This allowed command injection if a malicious dependency name was retrieved from the registry.
2. In `cli/src/commands/add.ts`, `targetPath` for downloaded component files was created using `path.join(componentsDir, file.name)` without verifying the resulting path. This allowed an arbitrary file write (path traversal) vulnerability if the registry returned a malicious `file.name` like `../../../package.json`.

**Learning:**
The CLI downloads code directly from a remote API. If the registry endpoint is compromised or spoofed, it can send back malicious JSON payloads resulting in remote code execution or file overwrite on the developer's machine due to unsafe `execa` usage and unsafe file paths.

**Prevention:**
Always separate commands and arguments when using `execa` or child processes, never use `shell: true` with untrusted input, and place dependency specs after an option separator. Normalize output paths, verify containment with `path.relative`, and reject existing symlink path segments before saving files from external sources.
## 2026-08-29 - [XSS Vulnerability in Syntax Highlighting via dangerouslySetInnerHTML]
**Vulnerability:** The `highlightSyntax` function in `ComponentShowcase.tsx` escaped basic HTML characters but then used regex to inject unescaped span tags for syntax highlighting. The resulting string was rendered using React's `dangerouslySetInnerHTML`. While basic XSS was prevented by escaping angle brackets, relying solely on manual string replacements before passing to `dangerouslySetInnerHTML` is a fragile pattern prone to edge-case bypasses and injection risks.
**Learning:** When generating HTML strings programmatically (like syntax highlighting) for direct injection into the DOM, manual string escaping is insufficient and dangerous. Furthermore, in Server-Side Rendered (SSR) environments like Next.js, standard sanitization libraries like `dompurify` will fail due to the missing `window` object.
**Prevention:** Always use a robust, actively maintained sanitization library like DOMPurify to wrap the final HTML string before passing it to `dangerouslySetInnerHTML`. In SSR environments like Next.js workspaces, specifically use `isomorphic-dompurify` to prevent server-side errors while maintaining client-side security.
