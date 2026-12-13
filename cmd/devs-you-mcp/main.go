// Command devs-you-mcp bridges stdio JSON-RPC 2.0 Model Context Protocol (MCP) hosts
// (Claude Code, Cursor, Windsurf, VS Code) to https://devs.you/mcp.
package main

import (
	"bufio"
	"bytes"
	"context"
	"fmt"
	"os"
	"strings"
	"time"

	devsyoumcp "github.com/doudou0801/devs-you-mcp"
)

func main() {
	for _, arg := range os.Args[1:] {
		switch arg {
		case "-v", "--version":
			fmt.Printf("devs-you-mcp v%s (Go)\n", devsyoumcp.Version)
			return
		case "-h", "--help":
			fmt.Printf("devs-you-mcp v%s — Official Go MCP server for https://devs.you\n", devsyoumcp.Version)
			fmt.Println("Usage: devs-you-mcp (reads newline-delimited JSON-RPC 2.0 from stdin)")
			return
		}
	}

	client := devsyoumcp.NewClient()
	if envURL := strings.TrimSpace(os.Getenv("DEVS_YOU_BASE_URL")); envURL != "" {
		client.BaseURL = envURL
	}

	scanner := bufio.NewScanner(os.Stdin)
	buf := make([]byte, 0, 64*1024)
	scanner.Buffer(buf, 4*1024*1024)

	for scanner.Scan() {
		line := bytes.TrimSpace(scanner.Bytes())
		if len(line) == 0 {
			continue
		}
		ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
		resp, status, err := client.ForwardMCP(ctx, line)
		cancel()
		if err != nil {
			continue
		}
		trimmed := bytes.TrimSpace(resp)
		if status == 202 || len(trimmed) == 0 {
			continue
		}
		os.Stdout.Write(trimmed)
		os.Stdout.Write([]byte("\n"))
	}
}
