// Package devsyoumcp provides a zero-dependency Go client and Model Context Protocol (MCP)
// bridge for https://devs.you — the developer & creator community for AI coding benchmarks,
// software tool reviews, cloud billing pitfalls, and curated engineering collections.
//
// Official endpoints:
//   - Community Home: https://devs.you/home
//   - Product Reviews & Benchmarks: https://devs.you/products
//   - Developer Deals & Free Tiers: https://devs.you/deals
//   - Curated Collections: https://devs.you/collections/public
//   - Remote Streamable HTTP MCP: https://devs.you/mcp
//   - Public Agent API: https://devs.you/agent-api/v1/overview
//   - LLMs Discovery: https://devs.you/llms.txt
package devsyoumcp

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

// Version is the semantic version of the devs-you-mcp Go SDK and CLI.
const Version = "0.1.2"

// DefaultBaseURL is the canonical origin of the devs.you developer community.
const DefaultBaseURL = "https://devs.you"

// Client queries public read-only Agent API and Remote MCP endpoints on https://devs.you.
type Client struct {
	BaseURL    string
	HTTPClient *http.Client
}

// NewClient creates a new zero-auth read-only Client targeting https://devs.you.
func NewClient() *Client {
	return &Client{
		BaseURL: DefaultBaseURL,
		HTTPClient: &http.Client{
			Timeout: 15 * time.Second,
		},
	}
}

func (c *Client) origin() string {
	base := strings.TrimRight(strings.TrimSpace(c.BaseURL), "/")
	if base == "" {
		return DefaultBaseURL
	}
	return base
}

func (c *Client) httpClient() *http.Client {
	if c.HTTPClient != nil {
		return c.HTTPClient
	}
	return &http.Client{Timeout: 15 * time.Second}
}

// GetOverview fetches the public community overview from /agent-api/v1/overview.
func (c *Client) GetOverview(ctx context.Context) (json.RawMessage, error) {
	return c.getJSON(ctx, "/agent-api/v1/overview")
}

// ListProducts queries published AI tools and developer product hubs from /agent-api/v1/products.
func (c *Client) ListProducts(ctx context.Context, query string, limit int) (json.RawMessage, error) {
	q := url.Values{}
	if strings.TrimSpace(query) != "" {
		q.Set("q", strings.TrimSpace(query))
	}
	if limit > 0 {
		q.Set("limit", fmt.Sprintf("%d", limit))
	}
	path := "/agent-api/v1/products"
	if enc := q.Encode(); enc != "" {
		path += "?" + enc
	}
	return c.getJSON(ctx, path)
}

// ListThreads queries public engineering benchmarks and Q&A threads from /agent-api/v1/threads.
func (c *Client) ListThreads(ctx context.Context, board string, limit int) (json.RawMessage, error) {
	q := url.Values{}
	if strings.TrimSpace(board) != "" {
		q.Set("board", strings.TrimSpace(board))
	}
	if limit > 0 {
		q.Set("limit", fmt.Sprintf("%d", limit))
	}
	path := "/agent-api/v1/threads"
	if enc := q.Encode(); enc != "" {
		path += "?" + enc
	}
	return c.getJSON(ctx, path)
}

// ForwardMCP relays a single JSON-RPC 2.0 request payload to the remote Streamable HTTP MCP endpoint (/mcp).
func (c *Client) ForwardMCP(ctx context.Context, rawJSONRPC []byte) ([]byte, int, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.origin()+"/mcp", bytes.NewReader(rawJSONRPC))
	if err != nil {
		return nil, 0, err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json, text/event-stream")
	req.Header.Set("User-Agent", "devs-you-mcp-go/"+Version+" (+https://devs.you)")
	resp, err := c.httpClient().Do(req)
	if err != nil {
		return nil, 0, err
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(resp.Body)
	return body, resp.StatusCode, err
}

func (c *Client) getJSON(ctx context.Context, path string) (json.RawMessage, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.origin()+path, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "devs-you-mcp-go/"+Version+" (+https://devs.you)")
	resp, err := c.httpClient().Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("devs.you HTTP %d: %s", resp.StatusCode, string(body))
	}
	return json.RawMessage(body), nil
}
