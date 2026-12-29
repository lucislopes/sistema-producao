import {ArrowUpRight} from 'lucide-react'
import {useContext,useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {AuthContext} from '../contexts/AuthContext'
import {api} from '../services/api'
import {atalhosEmpresa,podeAcessarArea} from '../utils/navegacaoEmpresa'

const tipos={PRODUTO:'Produtos',SERVICO:'Serviços',PROMOCAO:'Promoções',LISTA:'Listas de interesse',BANNER:'Destaques',PAGINA:'Atendimento geral'}
const origens={catalogo:'Catálogo',equipamentos:'Máquinas e ferramentas',servicos:'Serviços',banner:'Banner',banners:'Banners',pagina:'Página',detalhe:'Ficha individual',lista:'Lista de interesse',cortecloud:'Cortecloud','area-cliente':'Área do Cliente','consultar-pedido':'Consulta de pedido',navegacao:'Navegação',contato:'Contato',orcamento:'Iniciar projeto',solucoes:'Apresentação',softwares:'Softwares',sobre:'Institucional',promocoes:'Promoções',publicos:'Públicos atendidos',beneficios:'Benefícios',marcas:'Marcas','como-funciona':'Como funciona','preparar-projeto':'Orientações'}
const numero=valor=>Number(valor||0).toLocaleString('pt-BR')

export function SiteDashboard({relatorios=false}) {
  const {usuario}=useContext(AuthContext)
  const permitido=usuario?.funcao==='ADMIN'||usuario?.permissoesSite?.includes('RELATORIOS_EMPRESA')
  const [inicio,setInicio]=useState(()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}).slice(0,4)+'-01-01')
  const [fim,setFim]=useState(()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}))
  const [interesses,setInteresses]=useState(null),[erroInteresses,setErroInteresses]=useState('')
  const [historicoAberto,setHistoricoAberto]=useState(false)
  const [historico,setHistorico]=useState(null),[erroHistorico,setErroHistorico]=useState('')
  const [atualizacao,setAtualizacao]=useState(0)
  const [filtroTipo,setFiltroTipo]=useState(''),[filtroOrigem,setFiltroOrigem]=useState('')

  useEffect(()=>{
    if(!permitido)return
    const controller=new AbortController()
    setInteresses(null);setErroInteresses('')
    api.get('/site-relatorios/interesses',{params:{inicio,fim},signal:controller.signal})
      .then(({data})=>setInteresses(data))
      .catch(e=>{if(e.code!=='ERR_CANCELED')setErroInteresses(e.response?.data?.error||'Não foi possível carregar os cliques.')})
    return()=>controller.abort()
  },[permitido,inicio,fim,atualizacao])

  useEffect(()=>{
    if(!permitido||!historicoAberto)return
    const controller=new AbortController()
    setHistorico(null);setErroHistorico('')
    api.get('/site-relatorios/resumo',{params:{inicio,fim},signal:controller.signal})
      .then(({data})=>setHistorico(data))
      .catch(e=>{if(e.code!=='ERR_CANCELED')setErroHistorico(e.response?.data?.error||'Não foi possível carregar o histórico.')})
    return()=>controller.abort()
  },[permitido,historicoAberto,inicio,fim,atualizacao])

  const itens=interesses?.items||[]
  const soma=tipo=>itens.filter(i=>!tipo||i.tipo===tipo).reduce((total,i)=>total+i.cliques,0)
  const porOrigem=Object.entries(itens.reduce((total,i)=>({...total,[i.origem]:(total[i.origem]||0)+i.cliques}),{})).sort((a,b)=>b[1]-a[1])
  const filtrados=itens.filter(i=>(!filtroTipo||i.tipo===filtroTipo)&&(!filtroOrigem||i.origem===filtroOrigem))

  return <div className="space-y-6">
    {!relatorios&&<section aria-labelledby="gerenciar-site-titulo"><h1 id="gerenciar-site-titulo" className="text-2xl font-bold">Gerenciar site</h1><p className="mt-2 text-sm text-slate-600">Escolha o que deseja atualizar. Os acessos abaixo seguem suas permissões.</p><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{atalhosEmpresa.filter(a=>podeAcessarArea(usuario,a.permissao)).map(a=><Link key={a.path} to={'/empresa/'+a.path} className="group rounded-2xl border border-stone-200 bg-white p-4 transition-colors hover:border-emerald-400 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-700"><span className="flex items-start justify-between gap-3 font-semibold text-emerald-950">{a.label}<ArrowUpRight aria-hidden="true" size={18} className="shrink-0"/></span><span className="mt-2 block text-sm leading-relaxed text-slate-600">{a.descricao}</span></Link>)}</div></section>}
    <header>
      <h2 className="text-2xl font-bold">{relatorios?'Relatórios de interesse no WhatsApp':'Interesse no WhatsApp'}</h2>
      <p className="mt-2 text-gray-600">Acompanhe os cliques por produto, serviço, promoção e origem do contato.</p>
    </header>
    {!permitido?<p>Escolha uma área autorizada no menu para gerenciar o site.</p>:<>
      <div className="flex flex-wrap items-end gap-4 bg-white border rounded-xl p-4">
        <label>Início<input className="block border rounded p-2" type="date" value={inicio} max={fim} onChange={e=>{if(e.target.value)setInicio(e.target.value)}}/></label>
        <label>Fim<input className="block border rounded p-2" type="date" min={inicio} value={fim} onChange={e=>{if(e.target.value)setFim(e.target.value)}}/></label>
        <button type="button" className="rounded-lg bg-emerald-800 px-4 py-2 text-white disabled:opacity-50" disabled={!interesses&&!erroInteresses} onClick={()=>setAtualizacao(n=>n+1)}>Atualizar cliques</button>
      </div>
      <section aria-label="Indicadores de cliques no WhatsApp" className="space-y-4">
        <p className="text-sm text-gray-600">Cliques indicam interesse. Não confirmam conversa, orçamento, pedido ou venda; repetições e bloqueadores afetam as contagens.</p>
        {erroInteresses?<p role="alert">{erroInteresses}</p>:!interesses?<p role="status">Carregando cliques…</p>:<>
          {!interesses.ativo&&<p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4">A medição está desativada. Os contadores anteriores são preservados. {podeAcessarArea(usuario,'CONTEUDO')&&<Link className="font-semibold underline" to="/empresa/conteudo?secao=privacidade">Configurar WhatsApp e privacidade</Link>}</p>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[['Todos os cliques exibidos',soma()],['Produtos',soma('PRODUTO')],['Serviços',soma('SERVICO')],['Promoções',soma('PROMOCAO')]].map(([titulo,valor])=><article key={titulo} className="rounded-xl border border-emerald-100 bg-white p-5 shadow-sm"><p className="text-gray-600">{titulo}</p><strong className="mt-2 block text-3xl text-emerald-900">{numero(valor)}</strong></article>)}
          </div>
          <p className="text-xs text-gray-500">Totais das até 500 combinações exibidas no período. O total também inclui listas de interesse, destaques e atendimento geral.</p>
          <section className="rounded-xl border bg-white p-5">
            <h3 className="text-lg font-bold">De onde vieram os cliques</h3>
            {porOrigem.length?<ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{porOrigem.map(([origem,total])=><li key={origem} className="flex items-center justify-between gap-3 rounded-lg bg-emerald-50 p-3"><span>{origens[origem]||origem}</span><strong className="text-emerald-900">{numero(total)}</strong></li>)}</ul>:<p className="mt-3 text-gray-600">Nenhum clique registrado neste período.</p>}
          </section>
          <section className="rounded-xl border bg-white p-5">
            <h3 className="text-lg font-bold">Produtos, serviços e promoções consultados</h3>
            <p className="mt-2 text-xs text-gray-500">Os filtros abaixo afetam a tabela. Os cartões continuam mostrando o período selecionado.</p>
            <div className="my-4 flex flex-wrap gap-4">
              <label className="text-sm">Tipo<select className="mt-1 block rounded-lg border p-2" value={filtroTipo} onChange={e=>setFiltroTipo(e.target.value)}><option value="">Todos os tipos</option>{Object.entries(tipos).map(([tipo,nome])=><option key={tipo} value={tipo}>{nome}</option>)}</select></label>
              <label className="text-sm">Origem<select className="mt-1 block rounded-lg border p-2" value={filtroOrigem} onChange={e=>setFiltroOrigem(e.target.value)}><option value="">Todas as origens</option>{porOrigem.map(([origem])=><option key={origem} value={origem}>{origens[origem]||origem}</option>)}</select></label>
            </div>
            <div className="overflow-x-auto"><table className="w-full text-sm"><caption className="pb-3 text-left text-gray-500">Cliques agrupados por origem, tipo e item no período selecionado</caption><thead><tr>{['Origem','Tipo','Item','Cliques'].map(h=><th scope="col" className="p-2 text-left" key={h}>{h}</th>)}</tr></thead><tbody>{filtrados.map(i=><tr className="border-t" key={`${i.origem}-${i.tipo}-${i.itemId}`}><td className="p-2">{origens[i.origem]||i.origem}</td><td className="p-2">{tipos[i.tipo]||i.tipo}</td><td className="p-2">{i.nome||(i.tipo==='LISTA'?'Lista de interesse':'Atendimento geral')}</td><td className="p-2 font-semibold">{numero(i.cliques)}</td></tr>)}</tbody></table></div>
            {!filtrados.length&&<p className="mt-3 text-gray-600">Nenhum clique para os filtros selecionados.</p>}
          </section>
        </>}
      </section>
      <details className="rounded-xl border bg-white p-5" onToggle={event=>setHistoricoAberto(event.currentTarget.open)}>
        <summary className="cursor-pointer font-semibold">Histórico de orçamentos anteriores</summary>
        {historicoAberto&&<div className="mt-5 space-y-5">
          <p className="text-sm text-gray-600">Registros do fluxo anterior do site. Estes dados não medem os cliques ou o atendimento atual pelo WhatsApp.</p>
          {erroHistorico?<p role="alert">{erroHistorico}</p>:!historico?<p role="status">Carregando histórico…</p>:<>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[['Orçamentos históricos',historico.total],['Convertidos em pedidos',historico.convertidos],['Conversão histórica',`${historico.conversao.toFixed(1)}%`],['Tempo até primeiro atendimento',historico.atendimentoHoras===null?'Sem registros':`${historico.atendimentoHoras.toFixed(1)} h`]].map(([titulo,valor])=><article key={titulo} className="rounded-xl border bg-stone-50 p-4"><p className="text-gray-600">{titulo}</p><strong className="mt-2 block text-2xl">{valor}</strong></article>)}</div>
            <section><h3 className="font-bold">Situação dos orçamentos históricos do período</h3>{Object.entries(historico.status).map(([status,total])=><div className="flex justify-between border-b py-3" key={status}><span>{status.replaceAll('_',' ')}</span><strong>{total}</strong></div>)}{!historico.total&&<p className="mt-3">Nenhum orçamento histórico neste período.</p>}</section>
            <p className="text-sm text-gray-600">A conversão histórica considera orçamentos recebidos no período que possuem pedido vinculado. O tempo considera apenas solicitações com primeiro atendimento registrado.</p>
          </>}
          {usuario?.funcao==='ADMIN'&&<Link className="inline-block text-emerald-800 underline" to="/empresa/comercial">Consultar registros comerciais históricos</Link>}
        </div>}
      </details>
    </>}
  </div>
}
