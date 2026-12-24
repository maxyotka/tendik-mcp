FROM node:22-alpine

WORKDIR /app

COPY package.json ./
COPY bin ./bin

USER node

CMD ["node", "bin/tendik-mcp.js"]
