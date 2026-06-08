# Build stage
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
COPY . .
ARG NUXT_API_BASE_URL
ENV NUXT_API_BASE_URL=$NUXT_API_BASE_URL
RUN npm run build

# Production stage
FROM node:22-alpine
WORKDIR /app
COPY --from=builder /app/.output ./.output
COPY --from=builder /app/package*.json ./
EXPOSE 5000
ENV HOST=0.0.0.0
ENV PORT=5000
CMD ["node", ".output/server/index.mjs"]