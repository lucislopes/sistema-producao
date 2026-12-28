#!/usr/bin/env bash
# Somente leitura. Execute dentro da instalação atual; não publica nem faz backup/migração.
set -eu
diretorio=${1:-.}
cd "$diretorio"
raiz=$(git rev-parse --show-toplevel)
cd "$raiz"
origem=$(git remote get-url origin)
case "$origem" in
  https://github.com/lucislopes/sistema-producao.git|git@github.com:lucislopes/sistema-producao.git) ;;
  *) printf '%s\n' 'Repositório diferente do esperado. Conferência interrompida.' >&2; exit 1 ;;
esac
printf 'Instalação atual: %s\n' "$raiz"
git branch --show-current
git rev-parse HEAD
git status --short
docker compose version
docker compose config --services
docker compose ps --all --format '{{.Service}} {{.Name}} {{.Image}} {{.State}}'
for container in $(docker compose ps --all -q); do
  docker inspect --format '{{.Name}} image={{.Config.Image}} image-id={{.Image}} project={{index .Config.Labels "com.docker.compose.project"}} dir={{index .Config.Labels "com.docker.compose.project.working_dir"}}{{range .Mounts}}{{printf "\n  tipo=%s origem=%s destino=%s" .Type .Source .Destination}}{{end}}' "$container"
done
docker compose exec -T backend node --input-type=module <<'NODE'
import {PrismaClient} from '@prisma/client';
const db=new PrismaClient();
try {
  console.log(JSON.stringify({ambiente:{NODE_ENV:process.env.NODE_ENV,CORS_ORIGINS:process.env.CORS_ORIGINS||'',SITE_PUBLIC_URL:process.env.SITE_PUBLIC_URL||'',UPLOAD_DIR:process.env.UPLOAD_DIR||''}}));
  const config=await db.configuracaoSite.findUnique({where:{id:'principal'},select:{siteUrl:true,sistemaUrl:true,conteudo:true,ativo:true}});
  console.log(JSON.stringify({site:config?{ativo:config.ativo,siteUrl:config.siteUrl,sistemaUrl:config.sistemaUrl,politicaPrivacidadePreenchida:!!config.conteudo?.politicaPrivacidade,medirInteresse:config.conteudo?.medirInteresse??null,listaInteresseAtiva:config.conteudo?.listaInteresseAtiva??null}:null}));
  const modelos=['usuario','cliente','pedido','historicoPedido','produtoSite','paginaSite','publicacaoSite'];
  const contagens={};for(const modelo of modelos)contagens[modelo]=await db[modelo].count();
  console.log(JSON.stringify({contagens}));
  const migracoes=await db.$queryRaw`SELECT migration_name,finished_at,rolled_back_at FROM "_prisma_migrations" ORDER BY started_at`;
  console.log(JSON.stringify({migracoes}));
} finally {await db.$disconnect()}
NODE
printf '%s\n' 'Conferência concluída sem alteração de código, banco, ambiente ou serviços.'
