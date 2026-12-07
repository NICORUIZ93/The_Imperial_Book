# Imagen de The Imperial Book (linux/arm64 para la Orange Pi y linux/amd64).
#
# Etapa 1: compila Angular. Se fija a la plataforma de quien construye ($BUILDPLATFORM) porque el
# resultado (HTML/JS/CSS) no depende del procesador: así GitHub compila rápido sin emular ARM.
FROM --platform=$BUILDPLATFORM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# Etapa 2: sirve la SPA con Nginx sin privilegios (puerto 8080, usuario nginx).
FROM nginx:1.27-alpine AS runtime

# La configuración viaja DENTRO de la imagen: así funciona igual en Docker Compose y en Kubernetes.
RUN rm -f /etc/nginx/conf.d/default.conf && mkdir -p /etc/nginx/snippets
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/cabeceras-seguridad.conf /etc/nginx/snippets/cabeceras-seguridad.conf
COPY --from=builder /app/dist/the-imperial-book/browser /usr/share/nginx/html

# Permisos para ejecutar Nginx como usuario no root
RUN chown -R nginx:nginx /usr/share/nginx/html /var/cache/nginx /var/log/nginx \
    && touch /var/run/nginx.pid \
    && chown nginx:nginx /var/run/nginx.pid

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null 2>&1 || exit 1

USER nginx
CMD ["nginx", "-g", "daemon off;"]
