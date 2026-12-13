FROM node:20-alpine
WORKDIR /app
COPY package.json LICENSE README.md ./
COPY bin ./bin
ENTRYPOINT ["node", "/app/bin/devs-you-mcp.mjs"]
