//! # devs-you-mcp — Official Rust SDK & MCP Endpoints for [devs.you](https://devs.you)
//!
//! `devs-you-mcp` provides zero-dependency Rust endpoint builders, JSON-RPC 2.0 Model Context
//! Protocol (MCP) request constructors, and canonical URL helpers for the
//! **[devs.you Developer & Creator Community](https://devs.you/home)**.
//!
//! ## Zero-Install Remote MCP & Open Agent Endpoints
//!
//! Connect **Claude Code**, **Cursor**, **Windsurf**, or custom Rust AI agents directly to:
//!
//! - **Remote Streamable HTTP MCP**: `https://devs.you/mcp` ([MCP Discovery Manifest](https://devs.you/.well-known/mcp.json))
//! - **Community Home**: <https://devs.you/home>
//! - **AI Coding & Software Product Reviews (72+ Hubs)**: <https://devs.you/products>
//! - **Verified Cloud & AI Free Tiers / Deals**: <https://devs.you/deals>
//! - **24h Hot Product & Topic Rankings**: <https://devs.you/rankings>
//! - **Curated Public Developer Collections**: <https://devs.you/collections/public>
//! - **LLMs Context Index**: <https://devs.you/llms.txt> · <https://devs.you/llms-full.txt>
//! - **Public OpenAPI 3.1 Contract**: <https://devs.you/openapi.public.json>
//! - **Sibling AI Model Pricing Hub**: <https://apis.you>
//!
//! ## Featured AI & Infrastructure Benchmark Hubs on devs.you
//!
//! - [Cursor Community & Pro Quota Benchmarks](https://devs.you/products/cursor)
//! - [Claude Code Sandbox & Token Cost Guide](https://devs.you/products/claude-code)
//! - [Dify Workflow & Self-Hosted Docker Tuning](https://devs.you/products/dify)
//! - [OpenRouter Tiered Model Routing Benchmarks](https://devs.you/products/openrouter)
//! - [DeepSeek API & Local VRAM Sizing Tables](https://devs.you/products/deepseek)
//! - [Cloudflare Workers & OpenNext Edge Guide](https://devs.you/products/cloudflare-workers)
//! - [Obsidian Sync & Local Knowledge Base Community](https://devs.you/products/obsidian)
//! - [fnOS & Self-Hosted NAS Community](https://devs.you/products/fnos) · [Synology DSM](https://devs.you/products/synology-dsm)
//! - [Oracle Cloud Free ARM & Overseas VPS Benchmarks](https://devs.you/products/oracle-cloud) · [Hetzner](https://devs.you/products/hetzner) · [1Panel](https://devs.you/products/1panel)
//!
//! ## Example: Constructing an MCP `tools/call` Payload
//!
//! ```rust
//! use devs_you_mcp::{build_list_threads_rpc, DEFAULT_MCP_ENDPOINT};
//!
//! assert_eq!(DEFAULT_MCP_ENDPOINT, "https://devs.you/mcp");
//! let payload = build_list_threads_rpc(1, Some("coding"), 10);
//! assert!(payload.contains("\"list_public_threads\""));
//! ```

/// Canonical origin URL of the devs.you developer community.
pub const DEFAULT_BASE_URL: &str = "https://devs.you";

/// Zero-auth Streamable HTTP Model Context Protocol (MCP) endpoint on devs.you.
pub const DEFAULT_MCP_ENDPOINT: &str = "https://devs.you/mcp";

/// Public Agent API v1 overview endpoint.
pub const OVERVIEW_API_URL: &str = "https://devs.you/agent-api/v1/overview";

/// Semantic version of this SDK.
pub const VERSION: &str = "0.1.2";

/// Builds the canonical public product community URL on <https://devs.you/products>.
#[must_use]
pub fn product_hub_url(slug: &str) -> String {
    format!("{DEFAULT_BASE_URL}/products/{}", slug.trim().trim_matches('/'))
}

/// Builds the canonical Markdown Twin URL (`.md`) for a public discussion thread on <https://devs.you>.
#[must_use]
pub fn thread_markdown_url(thread_id: u64) -> String {
    format!("{DEFAULT_BASE_URL}/posts/{thread_id}.md")
}

/// Builds a JSON-RPC 2.0 `initialize` request string for <https://devs.you/mcp>.
#[must_use]
pub fn build_initialize_rpc(request_id: u64) -> String {
    format!(
        r#"{{"jsonrpc":"2.0","id":{request_id},"method":"initialize","params":{{"protocolVersion":"2025-03-26","capabilities":{{}},"clientInfo":{{"name":"devs-you-mcp-rs","version":"{VERSION}"}}}}}}"#
    )
}

/// Builds a JSON-RPC 2.0 `tools/call` payload for `list_public_threads` on <https://devs.you/mcp>.
#[must_use]
pub fn build_list_threads_rpc(request_id: u64, board_slug: Option<&str>, limit: u32) -> String {
    let clamped = limit.clamp(1, 50);
    match board_slug {
        Some(board) if !board.trim().is_empty() => {
            let safe_board = escape_json_str(board.trim());
            format!(
                r#"{{"jsonrpc":"2.0","id":{request_id},"method":"tools/call","params":{{"name":"list_public_threads","arguments":{{"board":"{safe_board}","limit":{clamped}}}}}}}"#
            )
        }
        _ => format!(
            r#"{{"jsonrpc":"2.0","id":{request_id},"method":"tools/call","params":{{"name":"list_public_threads","arguments":{{"limit":{clamped}}}}}}}"#
        ),
    }
}

fn escape_json_str(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    for ch in input.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if c.is_control() => {}
            c => out.push(c),
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builds_urls_and_rpc_payloads() {
        assert_eq!(product_hub_url("cursor"), "https://devs.you/products/cursor");
        assert_eq!(thread_markdown_url(2026121204000000001), "https://devs.you/posts/2026121204000000001.md");
        let init = build_initialize_rpc(1);
        assert!(init.contains("\"protocolVersion\":\"2025-03-26\""));
        let call = build_list_threads_rpc(2, Some("coding"), 5);
        assert!(call.contains("\"board\":\"coding\""));
    }
}
