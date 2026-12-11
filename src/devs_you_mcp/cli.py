"""Zero-dependency Python 3.10+ MCP stdio server for https://devs.you."""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

SERVER_NAME = "devs-you-mcp"
SERVER_VERSION = "0.1.1"
BASE_URL = os.environ.get("DEVS_YOU_BASE_URL", "https://devs.you").rstrip("/")
USER_AGENT = f"Mozilla/5.0 (compatible; devs-you-mcp/{SERVER_VERSION}; +https://devs.you)"

TOOLS: list[dict[str, Any]] = [
    {
        "name": "devs_you_overview",
        "description": (
            "Fetch an overview of devs.you (https://devs.you), including active developer boards, "
            "featured AI tools, curated public collections, and fresh engineering threads."
        ),
        "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False},
    },
    {
        "name": "devs_you_list_products",
        "description": (
            "Browse and filter AI coding assistants, LLM providers, cloud infrastructure, "
            "and developer tools reviewed on devs.you (/products)."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": 'Optional keyword to filter products (e.g., "claude", "cursor", "workers").',
                },
                "page": {"type": "integer", "minimum": 1, "maximum": 20, "default": 1},
                "limit": {"type": "integer", "minimum": 1, "maximum": 50, "default": 20},
            },
            "additionalProperties": False,
        },
    },
    {
        "name": "devs_you_list_threads",
        "description": (
            "List recent developer benchmarks, production postmortems, pricing comparisons, "
            "and tool discussions from devs.you."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "board": {
                    "type": "string",
                    "description": 'Optional board slug filter (e.g., "ai", "coding", "p-claude-code-general").',
                },
                "page": {"type": "integer", "minimum": 1, "maximum": 50, "default": 1},
                "limit": {"type": "integer", "minimum": 1, "maximum": 50, "default": 15},
            },
            "additionalProperties": False,
        },
    },
    {
        "name": "devs_you_get_thread",
        "description": (
            "Read a full public discussion thread and its replies from devs.you by thread ID, "
            "including canonical URL citation."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "id": {"type": "string", "description": "Numeric thread ID from devs.you."}
            },
            "required": ["id"],
            "additionalProperties": False,
        },
    },
    {
        "name": "devs_you_search",
        "description": "Search devs.you discussions, AI product communities, and curated collections by keyword or #topic.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "keyword": {
                    "type": "string",
                    "description": 'Search keyword or #topic query (e.g., "Claude Code", "Workers", "#AI Agent").',
                },
                "limit": {"type": "integer", "minimum": 1, "maximum": 30, "default": 10},
            },
            "required": ["keyword"],
            "additionalProperties": False,
        },
    },
]


def _http_get_json(pathname: str, timeout: float = 8.0) -> tuple[bool, Any]:
    req = urllib.request.Request(
        f"{BASE_URL}{pathname}",
        headers={"Accept": "application/json", "User-Agent": USER_AGENT},
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status != 200:
                return False, None
            return True, json.loads(resp.read().decode("utf-8"))
    except Exception:
        return False, None


def _http_get_text(pathname: str, timeout: float = 8.0) -> tuple[bool, str]:
    req = urllib.request.Request(
        f"{BASE_URL}{pathname}",
        headers={"Accept": "text/plain", "User-Agent": USER_AGENT},
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status != 200:
                return False, ""
            return True, resp.read().decode("utf-8", "replace")
    except Exception:
        return False, ""


def _clamp(val: Any, default: int, lo: int, hi: int) -> int:
    try:
        n = int(val)
    except Exception:
        return default
    return max(lo, min(hi, n))


def call_tool(name: str, args: dict[str, Any]) -> str:
    if name == "devs_you_overview":
        ok, data = _http_get_json("/agent-api/v1/overview")
        if ok and data:
            return json.dumps(data, ensure_ascii=False, indent=2)
        ok_txt, txt = _http_get_text("/llms.txt")
        if ok_txt and txt:
            return txt
        raise RuntimeError(f"Unable to fetch overview from {BASE_URL}")

    if name == "devs_you_list_products":
        page = _clamp(args.get("page"), 1, 1, 20)
        limit = _clamp(args.get("limit"), 20, 1, 50)
        q = str(args.get("query") or "").strip().lower()
        fetch_limit = 50 if q else limit
        ok, data = _http_get_json(f"/agent-api/v1/products?page={page}&limit={fetch_limit}")
        if ok and isinstance(data, dict) and isinstance(data.get("items"), list):
            items = list(data["items"])
            if q and page == 1 and data.get("hasMore"):
                ok2, data2 = _http_get_json("/agent-api/v1/products?page=2&limit=50")
                if ok2 and isinstance(data2, dict) and isinstance(data2.get("items"), list):
                    items.extend(data2["items"])
        else:
            fb_size = 100 if q else limit
            _, fb = _http_get_json(f"/prod-api/api/products/public-export?pageNum={page}&pageSize={fb_size}")
            raw_data = (fb or {}).get("data") if isinstance(fb, dict) else None
            rows = (
                raw_data
                if isinstance(raw_data, list)
                else (fb or {}).get("rows") or (raw_data or {}).get("rows") or []
            )
            items = [
                {
                    "id": str(p.get("id")),
                    "slug": p.get("slug"),
                    "name": p.get("name"),
                    "nature": p.get("nature"),
                    "summary": p.get("subtitle") or p.get("description") or "",
                    "canonicalUrl": f"{BASE_URL}/products/{urllib.parse.quote(str(p.get('slug') or p.get('id')), safe='')}",
                }
                for p in rows
                if isinstance(p, dict)
            ]
        if q:
            items = [
                p
                for p in items
                if q in f"{p.get('name', '')} {p.get('slug', '')} {p.get('summary', '')}".lower()
            ][:limit]
        return json.dumps({"source": f"{BASE_URL}/products", "count": len(items), "items": items}, ensure_ascii=False, indent=2)

    if name == "devs_you_list_threads":
        page = _clamp(args.get("page"), 1, 1, 50)
        limit = _clamp(args.get("limit"), 15, 1, 50)
        board = str(args.get("board") or "").strip()
        params = {"page": str(page), "limit": str(limit)}
        if board:
            params["board"] = board
        ok, data = _http_get_json(f"/agent-api/v1/threads?{urllib.parse.urlencode(params)}")
        if ok and data:
            return json.dumps(data, ensure_ascii=False, indent=2)

        fb_params = {"pageNum": str(page), "pageSize": str(limit), "sort": "latest"}
        if board:
            fb_params["boardSlug"] = board
        _, fb = _http_get_json(f"/prod-api/api/forum/threads?{urllib.parse.urlencode(fb_params)}")
        rows = (fb or {}).get("rows") or ((fb or {}).get("data") or {}).get("rows") or []
        items = [
            {
                "id": str(t.get("id")),
                "title": t.get("title"),
                "boardName": t.get("boardName"),
                "boardSlug": t.get("boardSlug"),
                "productName": t.get("productName"),
                "summary": t.get("summary") or "",
                "replyCount": t.get("replyCount") or 0,
                "likeCount": t.get("likeCount") or 0,
                "publishedAt": t.get("publishTime") or t.get("createTime"),
                "canonicalUrl": f"{BASE_URL}/posts/{urllib.parse.quote(str(t.get('id')), safe='')}",
            }
            for t in rows
            if isinstance(t, dict)
        ]
        return json.dumps({"source": f"{BASE_URL}/home", "count": len(items), "items": items}, ensure_ascii=False, indent=2)

    if name == "devs_you_get_thread":
        tid = str(args.get("id") or "").strip()
        if not re.match(r"^[1-9]\d{0,18}$", tid):
            raise ValueError("Invalid thread id: expected a positive numeric ID.")
        ok, data = _http_get_json(f"/agent-api/v1/threads/{urllib.parse.quote(tid, safe='')}")
        if ok and data:
            return json.dumps(data, ensure_ascii=False, indent=2)

        ok_fb, fb = _http_get_json(f"/prod-api/api/forum/threads/{urllib.parse.quote(tid, safe='')}")
        detail = (fb or {}).get("data") if isinstance(fb, dict) and "data" in fb else fb
        if not ok_fb or not isinstance(detail, dict) or not detail.get("id"):
            raise RuntimeError(f"Thread {tid} not found on {BASE_URL}")
        canonical = f"{BASE_URL}/posts/{urllib.parse.quote(str(detail['id']), safe='')}"
        return json.dumps(
            {
                "id": str(detail["id"]),
                "title": detail.get("title"),
                "boardName": detail.get("boardName"),
                "author": detail.get("userNickName") or detail.get("userName"),
                "publishedAt": detail.get("publishTime") or detail.get("createTime"),
                "content": detail.get("content") or detail.get("summary") or "",
                "canonicalUrl": canonical,
                "citationMarkdown": f"[{detail.get('title')}]({canonical}) — devs.you",
            },
            ensure_ascii=False,
            indent=2,
        )

    if name == "devs_you_search":
        keyword = str(args.get("keyword") or "").strip()
        if not keyword:
            raise ValueError("keyword is required")
        limit = _clamp(args.get("limit"), 10, 1, 30)
        _, s = _http_get_json(
            f"/prod-api/api/search?keyword={urllib.parse.quote(keyword)}&pageNum=1&pageSize={limit}"
        )
        rows = (s or {}).get("rows") or ((s or {}).get("data") or {}).get("rows") or ((s or {}).get("data") or {}).get("items") or []
        if isinstance(rows, list) and rows:
            items = []
            for r in rows[:limit]:
                if not isinstance(r, dict):
                    continue
                eid = str(r.get("entityId") or r.get("threadId") or r.get("id") or "")
                etype = r.get("entityType") or r.get("type") or "thread"
                url = (
                    f"{BASE_URL}/products/{urllib.parse.quote(str(r.get('slug') or eid), safe='')}"
                    if etype == "product"
                    else f"{BASE_URL}/posts/{urllib.parse.quote(eid, safe='')}"
                )
                items.append(
                    {
                        "type": etype,
                        "id": eid,
                        "title": re.sub(r"</?em>", "", str(r.get("title") or r.get("name") or "")),
                        "snippet": re.sub(
                            r"</?em>",
                            "",
                            str(r.get("summary") or r.get("content") or r.get("description") or ""),
                        )[:240],
                        "canonicalUrl": url,
                    }
                )
            return json.dumps({"query": keyword, "count": len(items), "items": items}, ensure_ascii=False, indent=2)

        ok_full, full = _http_get_text("/llms-full.txt")
        if ok_full and full:
            ql = keyword.lower()
            matched = [b for b in full.split("\n\n") if ql in b.lower()][:limit]
            if matched:
                return "\n\n---\n\n".join(matched)
        return f'No matches found on {BASE_URL} for "{keyword}". Browse {BASE_URL}/home or {BASE_URL}/products.'

    raise ValueError(f"Unknown tool: {name}")


def _send(msg: dict[str, Any], content_length_mode: bool) -> None:
    raw = json.dumps(msg, ensure_ascii=False).encode("utf-8")
    if content_length_mode:
        header = f"Content-Length: {len(raw)}\r\n\r\n".encode("ascii")
        sys.stdout.buffer.write(header + raw)
    else:
        sys.stdout.buffer.write(raw + b"\n")
    sys.stdout.buffer.flush()


def _handle_rpc(msg: dict[str, Any], content_length_mode: bool) -> None:
    req_id = msg.get("id")
    if req_id is None:
        return
    method = msg.get("method")
    params = msg.get("params") or {}

    if method == "initialize":
        client_ver = params.get("protocolVersion")
        negotiated = client_ver if isinstance(client_ver, str) and client_ver >= "2024-11-05" else "2024-11-05"
        _send(
            {
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {
                    "protocolVersion": negotiated,
                    "capabilities": {"tools": {}},
                    "serverInfo": {"name": SERVER_NAME, "version": SERVER_VERSION},
                    "instructions": (
                        "Use devs_you_* tools to search real-world developer benchmarks, AI coding tool reviews, "
                        "cloud pricing discussions, and curated collections from https://devs.you. "
                        "Always preserve canonicalUrl when citing."
                    ),
                },
            },
            content_length_mode,
        )
        return

    if method == "ping":
        _send({"jsonrpc": "2.0", "id": req_id, "result": {}}, content_length_mode)
        return

    if method == "tools/list":
        _send({"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}, content_length_mode)
        return

    if method == "tools/call":
        tname = str(params.get("name") or "")
        targs = params.get("arguments") or {}
        try:
            text = call_tool(tname, targs if isinstance(targs, dict) else {})
            _send(
                {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "result": {"content": [{"type": "text", "text": text}], "isError": False},
                },
                content_length_mode,
            )
        except Exception as exc:
            _send(
                {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "result": {"content": [{"type": "text", "text": f"Error: {exc}"}], "isError": True},
                },
                content_length_mode,
            )
        return

    _send(
        {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Method not found: {method}"}},
        content_length_mode,
    )


def main() -> None:
    if "--version" in sys.argv or "-v" in sys.argv:
        print(f"{SERVER_NAME} v{SERVER_VERSION}")
        return
    if "--help" in sys.argv or "-h" in sys.argv:
        print(
            f"{SERVER_NAME} v{SERVER_VERSION} — Model Context Protocol server for https://devs.you\n\n"
            "Usage:\n"
            "  uvx devs-you-mcp\n"
            "  claude mcp add devs-you -- uvx devs-you-mcp"
        )
        return

    buf = b""
    content_length_mode = False
    stdin = sys.stdin.buffer

    while True:
        chunk = stdin.read1(4096) if hasattr(stdin, "read1") else stdin.readline()
        if not chunk:
            break
        buf += chunk

        while buf:
            head = buf[:32].decode("utf-8", "ignore")
            if head.lower().startswith("content-length:"):
                content_length_mode = True
                sep = buf.find(b"\r\n\r\n")
                if sep == -1:
                    break
                hdr = buf[:sep].decode("utf-8", "ignore")
                m = re.search(r"content-length:\s*(\d+)", hdr, re.I)
                if not m:
                    buf = buf[sep + 4 :]
                    continue
                length = int(m.group(1))
                if len(buf) < sep + 4 + length:
                    break
                body = buf[sep + 4 : sep + 4 + length].decode("utf-8", "replace")
                buf = buf[sep + 4 + length :]
                try:
                    _handle_rpc(json.loads(body), True)
                except Exception:
                    pass
            else:
                nl = buf.find(b"\n")
                if nl == -1:
                    break
                line = buf[:nl].decode("utf-8", "replace").strip()
                buf = buf[nl + 1 :]
                if not line:
                    continue
                content_length_mode = False
                try:
                    _handle_rpc(json.loads(line), False)
                except Exception:
                    pass


if __name__ == "__main__":
    main()
