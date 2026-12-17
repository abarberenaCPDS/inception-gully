FROM node:24-alpine AS build
WORKDIR /build
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY public/ public/
COPY assets/ assets/
COPY sfx/synth.js sfx/
COPY bundle.js package.json ./
RUN node bundle.js

FROM node:24-alpine
WORKDIR /app
COPY --from=build /build/node_modules node_modules/
COPY network/ network/
COPY --from=build ["/build/Gully Storm.html", "./"]
COPY arcade.js arcade.html package.json ./
COPY sfx/ sfx/
COPY public/ public/
COPY room/ room/
COPY assets/*-OFL.txt assets/
COPY docs/previews/arena.jpg docs/previews/
ARG REVISION=local
ENV NODE_ENV=production BIND_ADDRESS=0.0.0.0 PORT=8080 REVISION=$REVISION
USER node
EXPOSE 8080
CMD ["node","arcade.js"]
