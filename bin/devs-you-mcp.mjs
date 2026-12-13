#!/usr/bin/env node
/**
 * devs-you-mcp — Official Zero-Dependency MCP Server for https://devs.you
 *
 * Supports both newline-delimited JSON-RPC 2.0 (MCP 2024-11-05 / 2025-03-26 standard stdio)
 * and Content-Length header framing for broad IDE/agent host compatibility.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SERVER_NAME = 'devs-you-mcp';
const SERVER_VERSION = '0.1.4';
const BASE_URL = (process.env.DEVS_YOU_BASE_URL || 'https://devs.you').replace(/\/+$/, '');
const USER_AGENT = `Mozilla/5.0 (compatible; devs-you-mcp/${SERVER_VERSION}; +https://devs.you)`;

if (process.argv.includes('--version') || process.argv.includes('-v')) {
  process.stdout.write(`${SERVER_NAME} v${SERVER_VERSION}\n`);
  process.exit(0);
}

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  process.stdout.write(
    `${SERVER_NAME} v${SERVER_VERSION} — Model Context Protocol server & CLI doctor for https://devs.you\n\n` +
      `Usage:\n` +
      `  npx -y devs-you-mcp                 Start MCP stdio server\n` +
      `  npx -y devs-you-mcp doctor          Inspect local MCP configs & verify remote connectivity\n` +
      `  claude mcp add --transport http devs-you https://devs.you/mcp\n`
  );
  process.exit(0);
}

if (process.argv[2] === 'doctor') {
  const candidates = [
    path.resolve(process.cwd(), '.cursor/mcp.json'),
    path.resolve(process.cwd(), '.vscode/mcp.json'),
    path.join(os.homedir(), '.cursor/mcp.json'),
    path.join(os.homedir(), 'Library/Application Support/Claude/claude_desktop_config.json'),
    path.join(os.homedir(), '.config/Claude/claude_desktop_config.json'),
  ];
  process.stdout.write(`\n[devs-you-mcp doctor v${SERVER_VERSION}]\n`);
  process.stdout.write(`------------------------------------------------------------\n`);
  let foundConfigs = 0;
  for (const cfgPath of candidates) {
    if (!fs.existsSync(cfgPath)) continue;
    foundConfigs++;
    try {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
      const servers = parsed.mcpServers || parsed.servers || {};
      const names = Object.keys(servers);
      const hasDevsYou = names.some((n) => n.includes('devs-you') || JSON.stringify(servers[n] || {}).includes('devs.you'));
      process.stdout.write(`  [OK] Valid JSON (${names.length} servers${hasDevsYou ? ', devs.you configured' : ''}): ${cfgPath}\n`);
    } catch (err) {
      process.stdout.write(`  [ERR] Invalid JSON in ${cfgPath}: ${err.message}\n`);
    }
  }
  if (foundConfigs === 0) {
    process.stdout.write(`  [INFO] No local .cursor/mcp.json or claude_desktop_config.json found in current directory/home.\n`);
  }
  try {
    const start = Date.now();
    const res = await fetch(`${BASE_URL}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': USER_AGENT },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-03-26',
          capabilities: {},
          clientInfo: { name: 'devs-you-mcp-doctor', version: SERVER_VERSION },
        },
      }),
    });
    const elapsed = Date.now() - start;
    process.stdout.write(`  [${res.ok ? 'OK' : 'WARN'}] Remote Streamable HTTP (${BASE_URL}/mcp): HTTP ${res.status} (${elapsed}ms)\n`);
  } catch (err) {
    process.stdout.write(`  [ERR] Remote Streamable HTTP (${BASE_URL}/mcp) unreachable: ${err.message}\n`);
  }
  process.stdout.write(`------------------------------------------------------------\n`);
  process.stdout.write(`  MCP Troubleshooting Board : ${BASE_URL}/boards/mcp\n`);
  process.stdout.write(`  AI Tool Benchmarks & Reviews: ${BASE_URL}/products\n`);
  process.stdout.write(`  Startup Cloud Credits     : ${BASE_URL}/deals\n`);
  process.stdout.write(`  Live LLM Token Pricing    : https://apis.you\n\n`);
  process.exit(0);
}

const TOOLS = [
  {
    name: 'devs_you_overview',
    description:
      'Fetch an overview of devs.you (https://devs.you), including active developer boards, featured AI tools, curated public collections, and fresh engineering threads.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: 'devs_you_list_products',
    description:
      'Browse and filter AI coding assistants, LLM providers, cloud infrastructure, and developer tools reviewed on devs.you (/products).',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Optional keyword to filter products by name, slug, or summary (e.g., "claude", "cursor", "workers").',
        },
        page: { type: 'integer', minimum: 1, maximum: 20, default: 1 },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 20 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'devs_you_list_threads',
    description:
      'List recent developer benchmarks, production postmortems, pricing comparisons, and tool discussions from devs.you.',
    inputSchema: {
      type: 'object',
      properties: {
        board: {
          type: 'string',
          description: 'Optional board slug filter (e.g., "ai", "coding", "p-claude-code-general", "p-cursor-general").',
        },
        page: { type: 'integer', minimum: 1, maximum: 50, default: 1 },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 15 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'devs_you_get_thread',
    description:
      'Read a full public discussion thread and its replies from devs.you by thread ID, including canonical URL citation.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Numeric thread ID from devs.you (e.g., "2026121014000000107").',
        },
      },
      required: ['id'],
      additionalProperties: false,
    },
  },
  {
    name: 'devs_you_search',
    description:
      'Search devs.you discussions, AI product communities, and curated collections by keyword or #topic.',
    inputSchema: {
      type: 'object',
      properties: {
        keyword: {
          type: 'string',
          description: 'Search keyword or #topic query (e.g., "Claude Code", "Cloudflare Workers", "#AI Agent").',
        },
        limit: { type: 'integer', minimum: 1, maximum: 30, default: 10 },
      },
      required: ['keyword'],
      additionalProperties: false,
    },
  },
];

async function httpGetJson(pathname, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE_URL}${pathname}`, {
      headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    return { ok: true, status: res.status, data: await res.json() };
  } finally {
    clearTimeout(timer);
  }
}

async function httpGetText(pathname, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE_URL}${pathname}`, {
      headers: { Accept: 'text/plain', 'User-Agent': USER_AGENT },
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, status: res.status, text: '' };
    return { ok: true, status: res.status, text: await res.text() };
  } finally {
    clearTimeout(timer);
  }
}

function clampInt(val, def, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return def;
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

async function callTool(name, args = {}) {
  if (name === 'devs_you_overview') {
    const agent = await httpGetJson('/agent-api/v1/overview');
    if (agent.ok && agent.data) return JSON.stringify(agent.data, null, 2);
    const llms = await httpGetText('/llms.txt');
    if (llms.ok && llms.text) return llms.text;
    throw new Error(`Unable to fetch overview from ${BASE_URL}`);
  }

  if (name === 'devs_you_list_products') {
    const page = clampInt(args.page, 1, 1, 20);
    const limit = clampInt(args.limit, 20, 1, 50);
    const q = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
    const fetchLimit = q ? 50 : limit;
    let items = [];

    const agent = await httpGetJson(`/agent-api/v1/products?page=${page}&limit=${fetchLimit}`);
    if (agent.ok && agent.data && Array.isArray(agent.data.items)) {
      items = agent.data.items;
      if (q && page === 1 && agent.data.hasMore) {
        const p2 = await httpGetJson(`/agent-api/v1/products?page=2&limit=50`);
        if (p2.ok && Array.isArray(p2.data?.items)) items = items.concat(p2.data.items);
      }
    } else {
      const fbSize = q ? 100 : limit;
      const fb = await httpGetJson(`/prod-api/api/products/public-export?pageNum=${page}&pageSize=${fbSize}`);
      const rows = Array.isArray(fb.data?.data)
        ? fb.data.data
        : fb.data?.rows || fb.data?.data?.rows || [];
      items = rows.map((p) => ({
        id: String(p.id),
        slug: p.slug,
        name: p.name,
        nature: p.nature,
        summary: p.subtitle || p.description || '',
        canonicalUrl: `${BASE_URL}/products/${encodeURIComponent(p.slug || p.id)}`,
      }));
    }
    if (q) {
      items = items
        .filter((p) => `${p.name || ''} ${p.slug || ''} ${p.summary || ''}`.toLowerCase().includes(q))
        .slice(0, limit);
    }
    return JSON.stringify({ source: `${BASE_URL}/products`, count: items.length, items }, null, 2);
  }

  if (name === 'devs_you_list_threads') {
    const page = clampInt(args.page, 1, 1, 50);
    const limit = clampInt(args.limit, 15, 1, 50);
    const board = typeof args.board === 'string' && args.board.trim() ? args.board.trim() : '';
    const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (board) qs.set('board', board);

    const agent = await httpGetJson(`/agent-api/v1/threads?${qs.toString()}`);
    if (agent.ok && agent.data) return JSON.stringify(agent.data, null, 2);

    const fbQs = new URLSearchParams({ pageNum: String(page), pageSize: String(limit), sort: 'latest' });
    if (board) fbQs.set('boardSlug', board);
    const fb = await httpGetJson(`/prod-api/api/forum/threads?${fbQs.toString()}`);
    const rows = fb.data?.rows || fb.data?.data?.rows || [];
    const items = rows.map((t) => ({
      id: String(t.id),
      title: t.title,
      boardName: t.boardName,
      boardSlug: t.boardSlug,
      productName: t.productName || null,
      summary: t.summary || '',
      replyCount: t.replyCount ?? 0,
      likeCount: t.likeCount ?? 0,
      publishedAt: t.publishTime || t.createTime || null,
      canonicalUrl: `${BASE_URL}/posts/${encodeURIComponent(String(t.id))}`,
    }));
    return JSON.stringify({ source: `${BASE_URL}/home`, count: items.length, items }, null, 2);
  }

  if (name === 'devs_you_get_thread') {
    const id = String(args.id || '').trim();
    if (!/^[1-9]\d{0,18}$/.test(id)) {
      throw new Error('Invalid thread id: expected a positive numeric ID.');
    }
    const agent = await httpGetJson(`/agent-api/v1/threads/${encodeURIComponent(id)}`);
    if (agent.ok && agent.data) return JSON.stringify(agent.data, null, 2);

    const fb = await httpGetJson(`/prod-api/api/forum/threads/${encodeURIComponent(id)}`);
    const detail = fb.data?.data || fb.data;
    if (!fb.ok || !detail || !detail.id) {
      throw new Error(`Thread ${id} not found on ${BASE_URL}`);
    }
    return JSON.stringify(
      {
        id: String(detail.id),
        title: detail.title,
        boardName: detail.boardName,
        author: detail.userNickName || detail.userName,
        publishedAt: detail.publishTime || detail.createTime,
        content: detail.content || detail.summary || '',
        canonicalUrl: `${BASE_URL}/posts/${encodeURIComponent(String(detail.id))}`,
        citationMarkdown: `[${detail.title}](${BASE_URL}/posts/${encodeURIComponent(String(detail.id))}) — devs.you`,
      },
      null,
      2
    );
  }

  if (name === 'devs_you_search') {
    const keyword = String(args.keyword || '').trim();
    if (!keyword) throw new Error('keyword is required');
    const limit = clampInt(args.limit, 10, 1, 30);

    const s = await httpGetJson(
      `/prod-api/api/search?keyword=${encodeURIComponent(keyword)}&pageNum=1&pageSize=${limit}`
    );
    const rows = s.data?.rows || s.data?.data?.rows || s.data?.data?.items || [];
    if (Array.isArray(rows) && rows.length > 0) {
      const items = rows.slice(0, limit).map((r) => {
        const id = String(r.entityId || r.threadId || r.id || '');
        const type = r.entityType || r.type || 'thread';
        const url =
          type === 'product'
            ? `${BASE_URL}/products/${encodeURIComponent(r.slug || id)}`
            : `${BASE_URL}/posts/${encodeURIComponent(id)}`;
        return {
          type,
          id,
          title: String(r.title || r.name || '').replace(/<\/?em>/g, ''),
          snippet: String(r.summary || r.content || r.description || '').replace(/<\/?em>/g, '').slice(0, 240),
          canonicalUrl: url,
        };
      });
      return JSON.stringify({ query: keyword, count: items.length, items }, null, 2);
    }

    // Fallback: filter latest threads & llms-full.txt
    const full = await httpGetText('/llms-full.txt');
    if (full.ok && full.text) {
      const qLower = keyword.toLowerCase();
      const matched = full.text
        .split('\n\n')
        .filter((b) => b.toLowerCase().includes(qLower))
        .slice(0, limit);
      return matched.length
        ? matched.join('\n\n---\n\n')
        : `No matches found on ${BASE_URL} for "${keyword}". Browse ${BASE_URL}/home or ${BASE_URL}/products.`;
    }
    return `No matches found on ${BASE_URL} for "${keyword}".`;
  }

  throw new Error(`Unknown tool: ${name}`);
}

let framingMode = 'ndjson'; // 'ndjson' | 'content-length'

function sendMessage(msg) {
  const json = JSON.stringify(msg);
  if (framingMode === 'content-length') {
    const byteLen = Buffer.byteLength(json, 'utf8');
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${json}`);
  } else {
    process.stdout.write(`${json}\n`);
  }
}

async function handleRpc(msg) {
  if (!msg || typeof msg !== 'object') return;
  const { id, method, params } = msg;

  // Notifications have no id
  if (id === undefined || id === null) return;

  try {
    if (method === 'initialize') {
      const clientVersion = params?.protocolVersion;
      const negotiated =
        typeof clientVersion === 'string' && clientVersion >= '2024-11-05'
          ? clientVersion
          : '2024-11-05';
      sendMessage({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: negotiated,
          capabilities: { tools: {} },
          serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
          instructions:
            'Use devs_you_* tools to search real-world developer benchmarks, AI coding tool reviews, cloud pricing discussions, and curated collections from https://devs.you. Always preserve canonicalUrl when citing.',
        },
      });
      return;
    }

    if (method === 'ping') {
      sendMessage({ jsonrpc: '2.0', id, result: {} });
      return;
    }

    if (method === 'tools/list') {
      sendMessage({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
      return;
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};
      try {
        const text = await callTool(toolName, toolArgs);
        sendMessage({
          jsonrpc: '2.0',
          id,
          result: { content: [{ type: 'text', text }], isError: false },
        });
      } catch (toolErr) {
        sendMessage({
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: `Error: ${toolErr.message || String(toolErr)}` }],
            isError: true,
          },
        });
      }
      return;
    }

    sendMessage({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  } catch (err) {
    sendMessage({
      jsonrpc: '2.0',
      id,
      error: { code: -32603, message: err.message || 'Internal error' },
    });
  }
}

let rawBuf = Buffer.alloc(0);
let rpcQueue = Promise.resolve();

function enqueueRpc(msg) {
  rpcQueue = rpcQueue.then(() => handleRpc(msg)).catch(() => {});
}

process.stdin.on('data', (chunk) => {
  rawBuf = Buffer.concat([rawBuf, chunk]);

  while (rawBuf.length > 0) {
    const preview = rawBuf.subarray(0, Math.min(rawBuf.length, 32)).toString('utf8');
    if (preview.startsWith('Content-Length:') || preview.startsWith('content-length:')) {
      framingMode = 'content-length';
      const headerEnd = rawBuf.indexOf('\r\n\r\n');
      if (headerEnd === -1) break;
      const headerStr = rawBuf.subarray(0, headerEnd).toString('utf8');
      const m = headerStr.match(/content-length:\s*(\d+)/i);
      if (!m) {
        rawBuf = rawBuf.subarray(headerEnd + 4);
        continue;
      }
      const len = Number(m[1]);
      const bodyStart = headerEnd + 4;
      if (rawBuf.length < bodyStart + len) break;
      const bodyStr = rawBuf.subarray(bodyStart, bodyStart + len).toString('utf8');
      rawBuf = rawBuf.subarray(bodyStart + len);
      try {
        enqueueRpc(JSON.parse(bodyStr));
      } catch {}
    } else {
      const nl = rawBuf.indexOf('\n');
      if (nl === -1) break;
      const line = rawBuf.subarray(0, nl).toString('utf8').trim();
      rawBuf = rawBuf.subarray(nl + 1);
      if (!line) continue;
      framingMode = 'ndjson';
      try {
        enqueueRpc(JSON.parse(line));
      } catch {}
    }
  }
});
