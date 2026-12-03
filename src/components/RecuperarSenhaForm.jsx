import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { z } from 'zod'

import { Button } from './Button'
import { Card } from './Card'
import { Input } from './Input'
import { usuarioService } from '../services/usuarioService'
import styles from '../styles/components/RecuperarSenhaForm.module.css'

const esquema = z.object({
  email: z.string().min(1, 'Informe seu e-mail.').email('E-mail inválido.'),
})

function RecuperarSenhaForm() {
  const [mensagem, setMensagem] = useState(null)
  const [erroGeral, setErroGeral] = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(esquema) })

  async function aoSubmeter({ email }) {
    setErroGeral(null)
    try {
      const resposta = await usuarioService.solicitarRedefinicao(email)
      setMensagem(resposta.mensagem)
    } catch (erro) {
      setErroGeral(erro.message)
    }
  }

  if (mensagem) {
    return (
      <Card className={styles.card}>
        <h1 className={styles.titulo}>Verifique seu e-mail</h1>
        <p className={styles.mensagem}>{mensagem}</p>
        <Link to="/login" className={styles.link}>Voltar para o login</Link>
      </Card>
    )
  }

  return (
    <Card className={styles.card}>
      <h1 className={styles.titulo}>Recuperar senha</h1>
      <p className={styles.mensagem}>Informe seu e-mail e enviaremos instruções de recuperação.</p>
      <form onSubmit={handleSubmit(aoSubmeter)} className={styles.formulario} noValidate>
        <Input
          label="E-mail"
          id="email"
          type="email"
          placeholder="voce@exemplo.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        {erroGeral ? <p role="alert" className={styles.erroGeral}>{erroGeral}</p> : null}
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Enviando...' : 'Enviar instruções'}
        </Button>
      </form>
      <p className={styles.rodape}><Link to="/login">Voltar para o login</Link></p>
    </Card>
  )
}

export { RecuperarSenhaForm }
