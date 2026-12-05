# ── 1단계: 패키지 설치 ──
FROM node:22-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ── 2단계: 빌드 ──
FROM node:22-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ── 3단계: 실행 (최종 이미지) ──
FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# 빌드 결과물만 복사 (소유자를 node 계정으로)
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

# 업로드 사진이 저장될 폴더 (나중에 Docker 볼륨과 연결됨)
RUN mkdir -p /data/uploads && chown -R node:node /data

USER node
EXPOSE 3000
CMD ["node", "server.js"]