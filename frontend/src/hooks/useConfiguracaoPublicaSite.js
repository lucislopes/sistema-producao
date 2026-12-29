import {useCallback,useEffect,useState} from 'react'
import {api} from '../services/api'

// A identidade pública é opcional no login. Sua indisponibilidade não bloqueia o acesso.
export function useConfiguracaoPublicaSite(){
  const [configuracao,setConfiguracao]=useState(null)
  const [carregando,setCarregando]=useState(true)
  const carregar=useCallback(async signal=>{
    if(!signal?.aborted)setCarregando(true)
    try{
      const base=String(api.defaults.baseURL||'/api').replace(/\/$/,'')
      const resposta=await fetch(base+'/public/configuracao',{signal,cache:'no-store'})
      if(!resposta.ok)throw new Error()
      const dados=await resposta.json()
      if(!signal?.aborted)setConfiguracao(dados)
    }catch{
      if(!signal?.aborted)setConfiguracao(null)
    }finally{if(!signal?.aborted)setCarregando(false)}
  },[])
  useEffect(()=>{const c=new AbortController();carregar(c.signal);return()=>c.abort()},[carregar])
  const recarregarConfiguracao=useCallback(()=>carregar(),[carregar])
  return {configuracao,carregando,recarregarConfiguracao}
}
