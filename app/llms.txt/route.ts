import {
  capabilities,
  features,
  gitDifferences,
  gitMap,
  install,
  mcpTools,
  product,
} from "../product";
import { posts } from "../blog/posts";

export const dynamic = "force-static";

export function GET() {
  const readOnlyTools = mcpTools.filter(([, annotation]) => annotation === "read-only");
  const destructiveTools = mcpTools.filter(([, annotation]) => annotation === "destructive");
  const text = `# Argon

> Argon gives AI agents disposable MongoDB sandboxes. Underneath it is Git for MongoDB: an MIT-licensed, self-hosted engine with branching, diff, reviewed merge, time travel, and undo.

## What you can do

${features
  .map((feature) => {
    const commands = feature.transcript
      .map(
        (entry) =>
          `\`${entry[0].replace(/[0-9a-f]{24}/, "<plan-id>").replace(/--approve \S+/, "--approve <approval_digest>")}\``,
      )
      .join(", ");
    return `- **${feature.name}**: ${feature.summary} Commands: ${commands}.${"limit" in feature ? ` Good to know: ${feature.limit}` : ""}`;
  })
  .join("\n")}

## Git for MongoDB

Each Argon command does for MongoDB documents what the Git command beside it does for files. Side by side: https://argonlabs.tech/features

${gitMap.map(([git, argon, effect]) => `- \`${git}\` corresponds to ${argon.map((command) => `\`${command}\``).join(" then ")}: ${effect}`).join("\n")}

Where it differs from Git: ${gitDifferences.join(" ")}

## Operating boundaries

${capabilities.map(([title, detail]) => `- **${title}**: ${detail}`).join("\n")}

## Releases and installation

- Engine: ${product.version}. CLI: \`${install.cli}\` (command: \`argon\`).
- The npm command requires npm 11.16+ with a supported Node.js version. It allows only argonctl's binary installer; npm 12 otherwise blocks the download script. Homebrew and source builds are available at https://argonlabs.tech/quickstart#install.
- Python SDK: ${product.sdkVersion}, installed from PyPI in a virtual environment: \`${install.langgraph}\`.
- MCP: follow the MongoDB and project prerequisites at https://argonlabs.tech/agents#mcp, then \`${install.mcp}\`.
- Start with the complete local setup: https://argonlabs.tech/quickstart

## MCP server

- \`argon mcp\` serves ${mcpTools.length} tools over stdio, or over Streamable HTTP with \`argon mcp --http\`: ${mcpTools.map(([name]) => name).join(", ")}.
- Every tool declares MCP annotations. ${readOnlyTools.map(([name]) => name).join(", ")} are read-only; ${destructiveTools.map(([name]) => name).join(", ")} are destructive.
- \`argon mcp --disable-tools argon_merge_apply\` withholds the apply tool so a person applies the reviewed plan with \`argon merge apply <plan-id>\`. \`--disable-tools\` takes a comma-separated list; \`argon mcp --read-only\` offers only the ${readOnlyTools.length} read-only tools.
- The server starts without a reachable MongoDB: the handshake and tools/list need no database, and it connects in the background as soon as MongoDB answers. A restarted server also resumes capture for sandboxes an earlier server handed out, without a tool call. A tool called while MongoDB is unreachable returns a tool error and the server stays up.
- Supported MCP revisions: 2024-11-05, 2025-03-26 and 2025-06-18 (handshake based). The 2026-07-28 per-request protocol is not supported; clients that support both fall back to the handshake.

## Local access and security

- The console and API bind 127.0.0.1 and, without a token, answer only to localhost and loopback hostnames; add others with ARGON_ALLOWED_HOSTS. ARGON_API_TOKEN enables Bearer auth.
- The wire proxy listens on loopback unless started with \`--listen <addr> --allow-remote\`; it does not authenticate clients.
- The npm installer verifies the downloaded binary against the SHA-256 published with the package.
- Security policy and private reporting: https://github.com/argon-lab/argon/security/policy

## Key links

- Website: https://argonlabs.tech
- Source: https://github.com/argon-lab/argon
- Release setup guide: ${product.guide}
- Agent adapters: https://github.com/argon-lab/argon-agents
- Reproducible benchmarks: https://github.com/argon-lab/benchmarks
- Features and limits: https://argonlabs.tech/features#capabilities
- Agent setup: https://argonlabs.tech/agents
- CLI install and commands by task: https://argonlabs.tech/cli
- Guides feed (Atom): https://argonlabs.tech/feed.xml
- Illustrated walkthrough: https://argonlabs.tech${product.demo}
- Hosted console: paused. Use https://argonlabs.tech/quickstart for the real engine.
- Two-agent example: ${product.example}

## Guides

${posts.map((post) => `- [${post.title}](https://argonlabs.tech/blog/${post.slug}): ${post.description}`).join("\n")}
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
