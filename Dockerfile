# The game, built and served by Caddy (see Caddyfile). Built by .github/workflows/image.yml on a version tag.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Firebase web config, compiled into the site (build args from the workflow's secrets).
ARG VITE_FIREBASE_API_KEY
ARG VITE_FIREBASE_AUTH_DOMAIN
ARG VITE_FIREBASE_PROJECT_ID
ARG VITE_FIREBASE_STORAGE_BUCKET
ARG VITE_FIREBASE_MESSAGING_SENDER_ID
ARG VITE_FIREBASE_APP_ID
RUN npm run build

FROM caddy:2-alpine
ARG VERSION=dev
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
RUN printf '{"status":"ok","version":"%s"}' "$VERSION" > /srv/healthz.json
ENV PORT=8080
EXPOSE 8080
