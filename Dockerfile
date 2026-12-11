FROM node:22-bookworm-slim AS web
WORKDIR /src
COPY package.json package-lock.json* ./
COPY . .
RUN npm install && npm run build

FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates wget \
  && wget -q -O /tmp/chrome.deb https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb \
  && apt-get install -y /tmp/chrome.deb \
  && rm /tmp/chrome.deb \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY server/package.json server/package-lock.json ./server/
RUN npm ci --omit=dev --prefix server
COPY server ./server
COPY shared ./shared
COPY --from=web /src/dist ./dist
ENV NODE_ENV=production
ENV STATIC_DIR=/app/dist
WORKDIR /app/server
CMD ["node", "src/index.js"]
