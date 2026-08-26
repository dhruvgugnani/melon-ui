## 2024-05-24 - [Command Injection and Path Traversal in CLI Component Installation]
**Vulnerability:**
1. The `getInstallCommand` in `cli/src/utils/package-manager.ts` returned a single concatenated string, and `cli/src/commands/add.ts` + `init.ts` passed it to `execa` with `{ shell: true }`. This allowed command injection if a malicious dependency name was retrieved from the registry.
2. In `cli/src/commands/add.ts`, `targetPath` for downloaded component files was created using `path.join(componentsDir, file.name)` without verifying the resulting path. This allowed an arbitrary file write (path traversal) vulnerability if the registry returned a malicious `file.name` like `../../../package.json`.

**Learning:**
The CLI downloads code directly from a remote API. If the registry endpoint is compromised or spoofed, it can send back malicious JSON payloads resulting in remote code execution or file overwrite on the developer's machine due to unsafe `execa` usage and unsafe file paths.

**Prevention:**
Always separate commands and arguments when using `execa` or child processes, never use `shell: true` with untrusted input, and place dependency specs after an option separator. Normalize output paths, verify containment with `path.relative`, and reject existing symlink path segments before saving files from external sources.
## 2024-05-24 - [XSS Vulnerability in Syntax Highlighter]
**Vulnerability:** The `highlightSyntax` function in `ComponentShowcase.tsx` returned a raw string with HTML tags (like `<span>`) generated via regex replacements, which was then directly passed to `dangerouslySetInnerHTML`. While it escaped initial `<` and `>` characters, any future modifications to the regex rules could easily bypass these checks and introduce an XSS vulnerability if unescaped user content slipped through.
**Learning:** Even if data appears 'escaped' manually via string replacement before being wrapped in HTML tags by custom logic, passing the final concatenated string to `dangerouslySetInnerHTML` is always a risk, especially in syntax highlighters where logic frequently changes.
**Prevention:** Always wrap the final output string with a robust sanitizer like `DOMPurify.sanitize()` (using `isomorphic-dompurify` in Next.js to avoid SSR issues) before passing it to `dangerouslySetInnerHTML`, establishing a reliable defense-in-depth layer.
