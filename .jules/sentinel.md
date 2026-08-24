## 2024-05-24 - [Command Injection and Path Traversal in CLI Component Installation]
**Vulnerability:**
1. The `getInstallCommand` in `cli/src/utils/package-manager.ts` returned a single concatenated string, and `cli/src/commands/add.ts` + `init.ts` passed it to `execa` with `{ shell: true }`. This allowed command injection if a malicious dependency name was retrieved from the registry.
2. In `cli/src/commands/add.ts`, `targetPath` for downloaded component files was created using `path.join(componentsDir, file.name)` without verifying the resulting path. This allowed an arbitrary file write (path traversal) vulnerability if the registry returned a malicious `file.name` like `../../../package.json`.

**Learning:**
The CLI downloads code directly from a remote API. If the registry endpoint is compromised or spoofed, it can send back malicious JSON payloads resulting in remote code execution or file overwrite on the developer's machine due to unsafe `execa` usage and unsafe file paths.

**Prevention:**
Always separate commands and arguments when using `execa` or child processes, never use `shell: true` with untrusted input, and place dependency specs after an option separator. Normalize output paths, verify containment with `path.relative`, and reject existing symlink path segments before saving files from external sources.
## 2024-05-24 - [Cross-Site Scripting (XSS) via dangerouslySetInnerHTML in ComponentShowcase]
**Vulnerability:** The `ComponentShowcase` component rendered dynamically generated code strings (like `usageCode` and `codeSnippet`) inside `dangerouslySetInnerHTML`. While it used a simple custom `highlightSyntax` function that escaped `<` and `>`, this approach is brittle and potentially bypassable if complex inputs or other unescaped characters are injected via the component registry API or dynamically constructed usage code.
**Learning:** Rendering user-controlled or external API-controlled content directly into the DOM using `dangerouslySetInnerHTML` is extremely risky, even with naive custom escaping functions. In SSR frameworks like Next.js, standard DOM-based sanitizers fail during server rendering.
**Prevention:** Always use a robust, actively maintained HTML sanitizer library. In Next.js/SSR environments, use `isomorphic-dompurify` to safely sanitize HTML content before passing it to `dangerouslySetInnerHTML`, ensuring both client and server-side safety without throwing `window is not defined` errors.
