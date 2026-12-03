import { createContext, useContext, useEffect, useState } from 'react'

import { usuarioService } from '../services/usuarioService'
import { registrarAoSessaoInvalida } from '../services/httpClient'
import { lerToken, persistirToken } from './authStorage'

const AuthContext = createContext(null)

function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    registrarAoSessaoInvalida(() => {
      persistirToken(null)
      setUsuario(null)
    })
  }, [])

  useEffect(() => {
    let cancelado = false

    async function hidratar() {
      const token = lerToken()
      if (!token) return

      try {
        const conta = await usuarioService.buscarContaAtual()
        if (!cancelado) setUsuario(conta)
      } catch {
        persistirToken(null)
        if (!cancelado) setUsuario(null)
      }
    }

    hidratar().finally(() => {
      if (!cancelado) setCarregando(false)
    })

    return () => {
      cancelado = true
    }
  }, [])

  async function abrirSessao(email, senha) {
    const sessao = await usuarioService.verificarCredenciais(email, senha)
    if (!sessao) return null

    persistirToken(sessao.accessToken)
    setUsuario(sessao.usuario)
    return sessao.usuario
  }

  async function login(email, senha) {
    return abrirSessao(email, senha)
  }

  function logout() {
    persistirToken(null)
    setUsuario(null)
  }

  async function cadastrar(dados) {
    await usuarioService.criar(dados)
    return abrirSessao(dados.email, dados.senha)
  }

  const valor = {
    usuario,
    autenticado: !!usuario,
    carregando,
    login,
    logout,
    cadastrar,
  }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth precisa ser usado dentro de um AuthProvider.')
  return contexto
}

export { AuthProvider, useAuth }
