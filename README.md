# devs-you-mcp

<!-- mcp-name: you.devs/devs-you-mcp -->

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25145939.svg)](https://doi.org/10.5281/zenodo.25145939)

<a href="https://glama.ai/mcp/servers/doudou0801/devs-you-mcp">
  <img width="380" height="200" src="https://glama.ai/mcp/servers/doudou0801/devs-you-mcp/badge" alt="devs-you-mcp MCP server" />
</a>

**Official Model Context Protocol (MCP) Server & Multi-Language SDK (Remote HTTP · Node.js · Python · Go) for [devs.you](https://devs.you)** — bring real-world AI coding benchmarks, developer tool evaluations, cloud billing postmortems, and curated tech collections directly into **Claude Code**, **Cursor**, **Windsurf**, **VS Code**, and any MCP-compatible AI agent.

- **Community Home**: [https://devs.you/home](https://devs.you/home)
- **Zero-Install Remote MCP**: `https://devs.you/mcp` ([Discovery Card](https://devs.you/.well-known/mcp.json))
- **Documentation & Benchmark Hub**: [https://doudou0801.github.io/devs-you-mcp/](https://doudou0801.github.io/devs-you-mcp/)
- **AI Tools & Product Reviews**: [https://devs.you/products](https://devs.you/products)
- **Curated Developer Collections**: [https://devs.you/collections/public](https://devs.you/collections/public)
- **Cloud & AI Subscription Deals**: [https://devs.you/deals](https://devs.you/deals)
- **24h Hot Rankings & Topics**: [https://devs.you/rankings](https://devs.you/rankings)
- **LLM & Agent Discovery Index**: [https://devs.you/llms.txt](https://devs.you/llms.txt) · [https://devs.you/llms-full.txt](https://devs.you/llms-full.txt)
- **Sibling AI Model Pricing Hub**: [https://apis.you](https://apis.you)

---

## Quick Start

### Option 0: Zero-Install Remote Streamable HTTP (Recommended)

Connect directly to `https://devs.you/mcp` with zero local installation or API key:

```bash
claude mcp add --transport http devs-you https://devs.you/mcp
```

Or install the open **Agent Skills** (`SKILL.md` for Claude Code, Cursor, Codex, GitHub Copilot, Antigravity):

```bash
npx skills add doudou0801/devs-you-mcp
```

Diagnose local `.cursor/mcp.json`, `.vscode/mcp.json`, and remote connectivity anytime:

```bash
npx -y devs-you-mcp doctor
```

Or run via official OCI Container (**GitHub Container Registry** / Docker):

```bash
docker run -i --rm ghcr.io/doudou0801/devs-you-mcp:latest
```

Or in `.cursor/mcp.json` / `mcp.json`:

```json
{
  "mcpServers": {
    "devs-you": {
      "url": "https://devs.you/mcp"
    }
  }
}
```

### Option 1: Node.js (`npx`)

```bash
claude mcp add devs-you -- npx -y devs-you-mcp
```

### Option 2: Python (`uvx` / `pip`)

```bash
claude mcp add devs-you -- uvx devs-you-mcp
```

### Option 3: Go (`go install` / Go SDK)

```bash
go install github.com/doudou0801/devs-you-mcp/cmd/devs-you-mcp@latest
```

Import as a Go library ([pkg.go.dev](https://pkg.go.dev/github.com/doudou0801/devs-you-mcp)):

```go
import devsyou "github.com/doudou0801/devs-you-mcp"
```

---

## Available MCP Tools

| Tool Name | Description |
| :--- | :--- |
| `devs_you_overview` / `get_community_overview` | Fetch an overview of [devs.you](https://devs.you), including active boards, featured AI tools, curated public collections, and latest engineering discussions. |
| `devs_you_list_products` / `list_public_products` | Browse and filter 70+ AI & developer product communities (e.g. [Claude Code](https://devs.you/products/claude-code), [Cursor](https://devs.you/products/cursor), [Dify](https://devs.you/products/dify), [OpenRouter](https://devs.you/products/openrouter), [DeepSeek](https://devs.you/products/deepseek), [Cloudflare Workers](https://devs.you/products/cloudflare-workers)). |
| `devs_you_list_threads` / `list_public_threads` | List fresh real-world benchmarks, migration pitfalls, and pricing comparisons by board or across the entire community. |
| `devs_you_get_thread` / `get_public_thread` | Read a full public thread, accepted Q&A solution, and top developer replies by ID with Markdown citation output. |
| `devs_you_search` / `get_public_markdown` | Search threads, AI product communities, and curated collections or retrieve clean YAML Frontmatter + Markdown twins. |

---

## 中文简介

`devs-you-mcp` 是 [devs.you 开发者与创造者社区](https://devs.you/home) 的官方开源 MCP（Model Context Protocol）服务端与多语言开发套件，同时支持 **免安装远程 Streamable HTTP (`https://devs.you/mcp`)**、**Node.js (`npx -y devs-you-mcp`)**、**Python (`uvx devs-you-mcp`)** 与 **Go (`go install github.com/doudou0801/devs-you-mcp/cmd/devs-you-mcp@latest`)** 四种接入方式。

接入后，你可以在 Claude Code、Cursor、Windsurf、Antigravity 等 AI 编程助手中直接检索：
- [AI 编程与大模型产品实测库](https://devs.you/products)（含 [Cursor](https://devs.you/products/cursor)、[Claude Code](https://devs.you/products/claude-code)、[Dify](https://devs.you/products/dify)、[OpenRouter](https://devs.you/products/openrouter)、[DeepSeek](https://devs.you/products/deepseek)、[Obsidian](https://devs.you/products/obsidian)、[飞牛 fnOS](https://devs.you/products/fnos)、[群晖 DSM](https://devs.you/products/synology-dsm) 等真实踩坑与选型对比）
- [精选公开开发者收藏夹](https://devs.you/collections/public)、[24h 实时热度排行榜](https://devs.you/rankings) 与 [算力及订阅福利线报](https://devs.you/deals)
- 搭配兄弟站 [APIS 大模型 API 价格与实时行情中心](https://apis.you) 一起使用，一站式完成模型比价与实战口碑核验。

---

## License

MIT © [devs.you Community](https://devs.you)
