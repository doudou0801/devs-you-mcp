/**
 * @module
 * Official TypeScript client & Model Context Protocol (MCP) helper for
 * {@link https://devs.you | devs.you Developer & Creator Community} — query real-world AI coding
 * benchmarks, software tool evaluations, cloud billing postmortems, and curated developer collections.
 *
 * @example
 * ```ts
 * import { DevsYouClient } from "@devs-you/mcp";
 *
 * const client = new DevsYouClient();
 * const overview = await client.getOverview();
 * console.log(overview);
 * ```
 */

/** Canonical origin of the devs.you developer community. */
export const DEVS_YOU_ORIGIN = "https://devs.you" as const;

/** Zero-auth remote Streamable HTTP MCP endpoint on devs.you. */
export const DEVS_YOU_MCP_URL = "https://devs.you/mcp" as const;

/** Options for configuring {@link DevsYouClient}. */
export interface DevsYouClientOptions {
  /** Base origin URL (defaults to `https://devs.you`). */
  baseUrl?: string;
  /** Custom `fetch` implementation for edge or test runtimes. */
  fetchImpl?: typeof fetch;
}

/** Query options for listing public developer product hubs. */
export interface ListProductsParams {
  /** Optional keyword filter (e.g. `"cursor"`, `"claude-code"`, `"dify"`). */
  query?: string;
  /** Page number (1-based). */
  page?: number;
  /** Items per page (1..50). */
  limit?: number;
}

/** Query options for listing public engineering benchmark and Q&A threads. */
export interface ListThreadsParams {
  /** Optional board slug filter (e.g. `"coding"`, `"tools"`). */
  board?: string;
  /** Page number (1-based). */
  page?: number;
  /** Items per page (1..50). */
  limit?: number;
}

/**
 * Zero-dependency read-only client for `https://devs.you` Agent API v1, Markdown Twins,
 * and Remote Streamable HTTP MCP (`https://devs.you/mcp`).
 */
export class DevsYouClient {
  readonly baseUrl: string;
  private readonly fetchFn: typeof fetch;

  constructor(options: DevsYouClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? DEVS_YOU_ORIGIN).replace(/\/+$/, "");
    this.fetchFn = options.fetchImpl ?? fetch;
  }

  /** Fetch the public community overview from `/agent-api/v1/overview`. */
  async getOverview(): Promise<unknown> {
    return await this.getJson("/agent-api/v1/overview");
  }

  /** List published AI coding tools and developer product communities from `/agent-api/v1/products`. */
  async listProducts(params: ListProductsParams = {}): Promise<unknown> {
    const qs = new URLSearchParams();
    if (params.query) qs.set("q", params.query);
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    const suffix = qs.size > 0 ? `?${qs.toString()}` : "";
    return await this.getJson(`/agent-api/v1/products${suffix}`);
  }

  /** List public technical discussions, benchmarks, and Q&A solutions from `/agent-api/v1/threads`. */
  async listThreads(params: ListThreadsParams = {}): Promise<unknown> {
    const qs = new URLSearchParams();
    if (params.board) qs.set("board", params.board);
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    const suffix = qs.size > 0 ? `?${qs.toString()}` : "";
    return await this.getJson(`/agent-api/v1/threads${suffix}`);
  }

  /** Fetch clean YAML Frontmatter + Markdown Twin for a public post or product slug. */
  async getMarkdownTwin(kind: "posts" | "products", idOrSlug: string): Promise<string> {
    const res = await this.fetchFn(`${this.baseUrl}/${kind}/${encodeURIComponent(idOrSlug)}.md`, {
      headers: { Accept: "text/markdown; charset=utf-8" },
    });
    if (!res.ok) {
      throw new Error(`devs.you Markdown Twin HTTP ${res.status}`);
    }
    return await res.text();
  }

  private async getJson(path: string): Promise<unknown> {
    const res = await this.fetchFn(`${this.baseUrl}${path}`, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      throw new Error(`devs.you Agent API HTTP ${res.status}`);
    }
    return await res.json();
  }
}
