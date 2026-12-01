# Build a partir da raiz do monorepo: docker build -f apps/api/Dockerfile .
# A mesma imagem roda a API (padrão) e o worker (command: node dist/worker.js).

FROM node:24-alpine AS base
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/

FROM base AS build
RUN npm ci -w api
COPY apps/api apps/api
RUN npm run build -w api

FROM base AS prod-deps
RUN npm ci -w api --omit=dev

FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/apps/api/package.json ./apps/api/
COPY --from=build /app/apps/api/dist ./apps/api/dist
WORKDIR /app/apps/api
USER node
EXPOSE 3001
CMD ["node", "dist/main.js"]
