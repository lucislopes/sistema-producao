FROM node:20-alpine AS build
WORKDIR /site
COPY . .
RUN node build.mjs
FROM nginx:alpine
COPY --from=build /site/dist /usr/share/nginx/html
# O checkout pode ter sido feito com umask 077. O worker nginx precisa ler
# os arquivos públicos e atravessar os diretórios, independentemente da origem.
RUN find /usr/share/nginx/html -type d -exec chmod 755 {} + \
 && find /usr/share/nginx/html -type f -exec chmod 644 {} +
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
