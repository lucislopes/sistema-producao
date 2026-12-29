import {useContext,useEffect,useState} from 'react'
import {NavLink,Outlet,useNavigate} from 'react-router-dom'
import {ExternalLink,LogOut,Menu,X} from 'lucide-react'
import {AuthContext} from '../contexts/AuthContext'
import {useConfiguracaoPublicaSite} from '../hooks/useConfiguracaoPublicaSite'
import {areasEmpresa,podeAcessarArea} from '../utils/navegacaoEmpresa'

export function EmpresaLayout(){
  const {usuario,logout}=useContext(AuthContext)
  const navigate=useNavigate()
  const {configuracao,carregando,recarregarConfiguracao}=useConfiguracaoPublicaSite()
  const [menuAberto,setMenuAberto]=useState(false)
  const empresa=configuracao||{}
  const nome=empresa.nomePublicoSite||empresa.nome||'Empresa'
  const siteUrl=empresa.siteUrl||(import.meta.env.DEV?'http://127.0.0.1:5180/':'')
  useEffect(()=>{const anterior=document.title;document.title=nome+' · Área da Empresa';return()=>{document.title=anterior}},[nome])
  const links=areasEmpresa.filter(area=>podeAcessarArea(usuario,area.permissao))
  return <div className="min-h-screen bg-stone-50 text-slate-900">
    <a href="#conteudo-empresa" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4">Pular para o conteúdo</a>
    <header className="border-b border-emerald-900 bg-emerald-950 text-white">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-5 px-4 py-5 md:px-8">
        <div className="flex min-w-0 items-center gap-4">{empresa.logoUrl&&<img src={empresa.logoUrl} alt={nome} className="h-16 w-32 rounded-xl bg-white object-contain p-2"/>}<div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-widest text-emerald-200">Área da Empresa</p><p className="mt-1 break-words text-xl font-bold">{nome}</p><p className="mt-1 text-sm text-emerald-100">{usuario?.nome} · {usuario?.funcao}</p></div></div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {siteUrl&&<a href={siteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 py-2 font-semibold text-emerald-950">Ver site <ExternalLink size={16}/></a>}
          {!usuario?.somenteSite&&<a href={empresa.sistemaUrl||'/dashboard'} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg border border-emerald-700 px-3 py-2">Sistema operacional</a>}
          <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 hover:bg-emerald-900" onClick={()=>{logout();navigate('/empresa/login')}}><LogOut size={16}/>Sair</button>
        </div>
      </div>
    </header>
    <div className="mx-auto grid max-w-[1600px] gap-5 px-4 py-5 md:px-8 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-8">
      <aside className="min-w-0">
        <button type="button" aria-expanded={menuAberto} aria-controls="menu-empresa" onClick={()=>setMenuAberto(v=>!v)} className="flex min-h-11 w-full items-center justify-between rounded-xl border bg-white px-4 py-3 font-semibold lg:hidden">Menu de gerenciamento {menuAberto?<X size={20}/>:<Menu size={20}/>}</button>
        <nav id="menu-empresa" aria-label="Área da Empresa" className={`${menuAberto?'block':'hidden'} mt-3 rounded-2xl border bg-white p-3 shadow-sm lg:sticky lg:top-5 lg:mt-0 lg:block`}>
          {[...new Set(links.map(area=>area.grupo))].map(grupo=><div key={grupo} className="mb-4 last:mb-0"><p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{grupo}</p>{links.filter(area=>area.grupo===grupo).map(area=><NavLink key={area.path} to={'/empresa'+(area.path?'/'+area.path:'')} end onClick={()=>setMenuAberto(false)} className={({isActive})=>`mb-1 block rounded-lg px-3 py-3 text-sm font-medium ${isActive?'bg-emerald-800 text-white':'text-slate-700 hover:bg-emerald-50 hover:text-emerald-950'}`}>{area.label}</NavLink>)}</div>)}
        </nav>
        <p className="mt-4 hidden px-3 text-xs leading-relaxed text-slate-500 lg:block">{carregando?'Carregando informações do site…':configuracao?.ativo?'Site ativo. Alterações salvas podem aparecer imediatamente.':'Confira a configuração do site para consultar seu estado.'}</p>
      </aside>
      <main id="conteudo-empresa" tabIndex={-1} className="min-w-0"><Outlet context={{configuracao,recarregarConfiguracao}}/></main>
    </div>
  </div>
}
