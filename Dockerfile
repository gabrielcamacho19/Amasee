# Amasee API — imagen de producción (solo backend; el front va en GitHub Pages)
FROM node:24-alpine

ENV NODE_ENV=production
WORKDIR /app

# Dependencias del servidor (Express + CORS) en una capa cacheable
COPY server/package.json server/package-lock.json ./server/
RUN cd server && npm ci --omit=dev && npm cache clean --force

# Código del servidor (sin BD: queda en el volumen)
COPY server ./server
RUN mkdir -p server/data && chown -R node:node /app/server

USER node
VOLUME ["/app/server/data"]
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4000/api/health || exit 1

CMD ["node", "--env-file-if-exists=.env", "server/index.js"]
