import {useContext,useEffect,useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {Eye,EyeOff,LockKeyhole,ArrowUpRight} from 'lucide-react'
import {AuthContext} from '../contexts/AuthContext'
import {Button} from '../components/ui/Button'
import {Input} from '../components/ui/Input'
import {useConfiguracaoPublicaSite} from '../hooks/useConfiguracaoPublicaSite'

export function Login({empresa=false}){
  const {login}=useContext(AuthContext)
  const navigate=useNavigate()
  const {configuracao}=useConfiguracaoPublicaSite()
  const [email,setEmail]=useState(''),[senha,setSenha]=useState('')
  const [erro,setErro]=useState(''),[entrando,setEntrando]=useState(false)
  const [mostrarSenha,setMostrarSenha]=useState(false),[capsLock,setCapsLock]=useState(false)
  const nome=configuracao?.nomePublicoSite||configuracao?.nome||'Área da Empresa'
  const siteUrl=configuracao?.siteUrl||(import.meta.env.DEV?'http://127.0.0.1:5180/':'')
  const TituloFormulario=empresa?'h2':'h1'
  useEffect(()=>{if(!empresa)return;const anterior=document.title;document.title=nome+' · Acesso da empresa';return()=>{document.title=anterior}},[empresa,nome])
  async function handleLogin(event){
    event.preventDefault()
    if(entrando)return
    setErro('');setEntrando(true)
    try{await login(email.trim(),senha);navigate(empresa?'/empresa':'/dashboard')}
    catch(error){setErro(error.response?.data?.error||'Não foi possível entrar. Confira os dados e tente novamente.')}
    finally{setEntrando(false)}
  }
  return <div className="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-10">
    <div className={`w-full overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-lg ${empresa?'max-w-4xl md:grid md:grid-cols-2':'max-w-md'}`}>
      {empresa&&<section className="flex flex-col justify-between bg-emerald-950 p-7 text-white md:p-10">
        <div>{configuracao?.logoUrl&&<img src={configuracao.logoUrl} alt={nome} className="mb-7 h-24 w-56 max-w-full rounded-2xl bg-white object-contain p-3"/>}<p className="text-xs font-semibold uppercase tracking-widest text-emerald-200">Área da Empresa</p><h1 className="mt-3 break-words text-3xl font-bold">{nome}</h1><p className="mt-4 text-sm leading-relaxed text-emerald-100">Gerencie o conteúdo que seus clientes encontram no site.</p><ul className="mt-6 hidden space-y-3 text-sm text-emerald-100 md:block"><li>Catálogo, serviços e promoções</li><li>Informações e contatos da empresa</li><li>Interesse dos clientes no WhatsApp</li></ul></div>
        {siteUrl&&<a href={siteUrl} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex min-h-11 items-center gap-2 self-start font-semibold">Ver site público <ArrowUpRight size={18}/></a>}
      </section>}
      <form onSubmit={handleLogin} className="p-7 md:p-10">
        <LockKeyhole size={25} className="mb-4 text-emerald-800" aria-hidden="true"/>
        <TituloFormulario className="text-2xl font-bold">{empresa?'Entrar para gerenciar':'Sistema Produção'}</TituloFormulario>
        <p className="mb-7 mt-2 text-sm text-slate-600">{empresa?'Use seu acesso de funcionário ou diretoria.':'Gestão de Pedidos e Produção'}</p>
        <div className="space-y-5">
          <label className="block text-sm font-semibold" htmlFor="login-email">E-mail<Input id="login-email" name="email" type="email" className="mt-2" autoComplete="username" required disabled={entrando} aria-invalid={Boolean(erro)} aria-describedby={erro?'login-erro':undefined} value={email} onChange={e=>setEmail(e.target.value)}/></label>
          <div><label className="text-sm font-semibold" htmlFor="login-senha">Senha</label><div className="relative mt-2"><Input id="login-senha" name="senha" type={mostrarSenha?'text':'password'} className="pr-14" autoComplete="current-password" required disabled={entrando} aria-invalid={Boolean(erro)} aria-describedby={erro?'login-erro':undefined} value={senha} onChange={e=>setSenha(e.target.value)} onKeyUp={e=>setCapsLock(e.getModifierState('CapsLock'))} onBlur={()=>setCapsLock(false)}/><button type="button" disabled={entrando} aria-label={mostrarSenha?'Ocultar senha':'Mostrar senha'} aria-pressed={mostrarSenha} onClick={()=>setMostrarSenha(v=>!v)} className="absolute inset-y-0 right-1 flex w-11 items-center justify-center rounded-lg text-slate-600 focus-visible:outline-2 focus-visible:outline-emerald-700">{mostrarSenha?<EyeOff size={20}/>:<Eye size={20}/>}</button></div>{capsLock&&<p role="status" className="mt-2 text-xs text-amber-800">Caps Lock está ativado.</p>}</div>
          {erro&&<p id="login-erro" role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{erro}</p>}
          <Button type="submit" className="w-full !bg-emerald-800 hover:!bg-emerald-700" loading={entrando}>{entrando?'Entrando…':'Entrar'}</Button>
        </div>
        <a href={empresa&&siteUrl?siteUrl.replace(/#.*$/,'')+'#area-cliente':'/acompanhar'} className="mt-7 block border-t pt-5 text-sm font-medium text-emerald-800 underline">Sou cliente: acompanhar meus pedidos</a>
      </form>
    </div>
  </div>
}
