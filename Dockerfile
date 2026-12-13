FROM node:20-alpine
LABEL org.opencontainers.image.title="devs-you-mcp" \
      org.opencontainers.image.description="Official Model Context Protocol (MCP) server & CLI doctor for devs.you — search AI coding benchmarks, tool reviews, cloud startup credits, and solved troubleshooting Q&A." \
      org.opencontainers.image.url="https://devs.you" \
      org.opencontainers.image.documentation="https://doudou0801.github.io/devs-you-mcp/" \
      org.opencontainers.image.source="https://github.com/doudou0801/devs-you-mcp" \
      org.opencontainers.image.vendor="devs.you Community" \
      org.opencontainers.image.licenses="MIT" \
      io.modelcontextprotocol.server.name="you.devs/devs-you-mcp"

WORKDIR /app
COPY package.json LICENSE README.md ./
COPY bin ./bin
ENTRYPOINT ["node", "/app/bin/devs-you-mcp.mjs"]
