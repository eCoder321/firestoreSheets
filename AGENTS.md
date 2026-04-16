<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:architecture-rules -->
# Core Architectural Guidelines

**1. Modular Architecture is Mandatory**
Do not allow files (especially React components like `CollectionExplorer.tsx`) to bloat into giant monoliths. If a component is growing past a few hundred lines or taking on multiple responsibilities (fetching, managing state, complex UI mapping), you MUST extract sub-components, custom hooks, or global state stores heavily. Giant files are expensive to refactor and prone to regression. Break them down actively as you build.

**2. First-Principles Thinking**
When faced with architectural decisions (e.g. "How should we handle state?" or "How do we bypass this gRPC limit?"), step back and apply first-principles thinking. Do not copy/paste blindly or apply band-aid fixes that put us in a loop of solving edge-cases. Solve the root cause elegantly, even if it requires a slight restructure. Explain your reasoning clearly before writing bulk code.
<!-- END:architecture-rules -->

<!-- BEGIN:git-rules -->
# Version Control Guidelines

**1. Continuous Git Tracking**
Every time you successfully complete a phase or implement a functioning feature, you MUST track your changes in Git by automatically running `git add .` and `git commit -m "Desc"`.
Do not ask for permission to commit if the code is validated and stable. Keep a clean, chronological Git history of your actions to protect the user against regressions.
<!-- END:git-rules -->
