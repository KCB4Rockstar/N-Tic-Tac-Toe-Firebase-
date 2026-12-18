# The game, built and served by Caddy (see Caddyfile). Built by .github/workflows/image.yml on a version tag.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY . .
RUN npm run build

FROM caddy:2-alpine
ARG VERSION=dev
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh
RUN printf '{"status":"ok","version":"%s"}' "$VERSION" > /srv/healthz.json
ENV PORT=8080
EXPOSE 8080
# Writes /srv/env.js from FIREBASE_* (set in App Deployer), then runs Caddy.
ENTRYPOINT ["docker-entrypoint.sh"]
