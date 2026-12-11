# devs-you-mcp

<!-- mcp-name: you.devs/devs-you-mcp -->

<a href="https://glama.ai/mcp/servers/@DDG0808/devs-you-mcp">
  <img width="380" height="200" src="https://glama.ai/mcp/servers/@DDG0808/devs-you-mcp/badge" alt="devs-you-mcp MCP server" />
</a>

**Official Model Context Protocol (MCP) Server for [devs.you](https://devs.you)** — bring real-world AI coding benchmarks, developer tool evaluations, cloud billing postmortems, and curated tech collections directly into **Claude Code**, **Cursor**, **Windsurf**, and any MCP-compatible AI agent.

- **Community Home**: [https://devs.you/home](https://devs.you/home)
- **AI Tools & Product Reviews**: [https://devs.you/products](https://devs.you/products)
- **Curated Developer Collections**: [https://devs.you/collections/public](https://devs.you/collections/public)
- **Cloud & AI Subscription Deals**: [https://devs.you/deals](https://devs.you/deals)
- **24h Hot Rankings & Topics**: [https://devs.you/rankings](https://devs.you/rankings)
- **LLM & Agent Discovery Index**: [https://devs.you/llms.txt](https://devs.you/llms.txt) · [https://devs.you/llms-full.txt](https://devs.you/llms-full.txt)
- **Sibling AI Model Pricing Hub**: [https://apis.you](https://apis.you)

---

## Why `devs-you-mcp`?

- **Zero External Dependencies**: Pure Node.js (`>=18`) and Python (`>=3.10`) standard-library implementations — starts in `<50ms` via `npx` or `uvx` with zero dependency bloat.
- **100% Anonymous & Read-Only**: No API key or login required. Queries public community intelligence from [devs.you](https://devs.you).
- **Citation-Ready Output**: Every product profile, benchmark thread, and curated collection returns its canonical URL (`https://devs.you/...`) for clean source attribution.

---

## Quick Start

### Option 1: Node.js (`npx`)

**Claude Code CLI:**

```bash
claude mcp add devs-you -- npx -y devs-you-mcp
```

**Cursor / Windsurf / Claude Desktop (`mcp.json`):**

```json
{
  "mcpServers": {
    "devs-you": {
      "command": "npx",
      "args": ["-y", "devs-you-mcp"]
    }
  }
}
```

### Option 2: Python (`uvx` / `pipx`)

```bash
claude mcp add devs-you -- uvx devs-you-mcp
```

Or via `pip`:

```bash
pip install devs-you-mcp
devs-you-mcp --version
```

---

## Available MCP Tools

| Tool Name | Description |
| :--- | :--- |
| `devs_you_overview` | Fetch an overview of [devs.you](https://devs.you), including active boards, featured AI tools, curated public collections, and latest engineering discussions. |
| `devs_you_list_products` | Browse and filter 70+ AI & developer product communities (e.g. [Claude Code](https://devs.you/products/claude-code), [Cursor](https://devs.you/products/cursor), [DeepSeek](https://devs.you/products/deepseek), [Cloudflare Workers](https://devs.you/products/cloudflare-workers)). |
| `devs_you_list_threads` | List fresh real-world benchmarks, migration pitfalls, and pricing comparisons by board or across the entire community. |
| `devs_you_get_thread` | Read a full public thread and top developer replies by ID with Markdown citation output. |
| `devs_you_search` | Search threads, AI product communities, and curated collections by keyword or `#topic`. |

---

## 中文简介

`devs-you-mcp` 是 [devs.you 开发者与创造者社区](https://devs.you/home) 的官方开源 MCP（Model Context Protocol）服务端，同时支持 **Node.js (`npx -y devs-you-mcp`)** 与 **Python (`uvx devs-you-mcp`)** 双生态零依赖秒启。

接入后，你可以在 Claude Code、Cursor、Windsurf 等 AI 编程助手中直接检索：
- [AI 编程与大模型产品实测库](https://devs.you/products)（含 [Claude Code](https://devs.you/products/claude-code)、[Cursor](https://devs.you/products/cursor)、[DeepSeek](https://devs.you/products/deepseek)、[Qwen](https://devs.you/products/qwen)、[Gemini](https://devs.you/products/gemini) 等真实踩坑与选型对比）
- [精选公开开发者收藏夹](https://devs.you/collections/public) 与 [算力及订阅福利线报](https://devs.you/deals)
- 搭配兄弟站 [APIS 大模型 API 价格与实时行情中心](https://apis.you) 一起使用，一站式完成模型比价与实战口碑核验。

---

## Try Online via Glama MCP Directory

You can inspect and test `devs-you-mcp` online before installing via its [Glama MCP Server listing](https://glama.ai/mcp/servers/@DDG0808/devs-you-mcp):
- Browse the server's tools, schema, and quality score
- Test the server online using [Glama MCP Inspector](https://glama.ai/mcp/inspector)

---

## License

MIT © [devs.you Community](https://devs.you)
