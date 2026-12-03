// Ícones de linha da biblioteca lucide-react.
import { AlertTriangle, Calendar, CheckCircle2, ClipboardList, Clock, PartyPopper } from 'lucide-react'
// `Link` navega sem recarregar; `useNavigate` navega por código (botão do estado vazio).
import { Link, useNavigate } from 'react-router-dom'

import { Card } from '../components/Card'
import { EmptyState } from '../components/EmptyState'
// Mostra "carregando"/"erro" antes de exibir o conteúdo da página.
import { PageStateBoundary } from '../components/PageStateBoundary'
import { PriorityBadge } from '../components/PriorityBadge'
import { StatCard } from '../components/StatCard'
// Sessão: de lá vem o nome do usuário para a saudação.
import { useAuth } from '../context/AuthContext'
// Hook de leitura das tarefas do usuário logado.
import { useTasks } from '../hooks/useTasks'
import { useResumo } from '../hooks/useResumo'
// Funções de data: "está atrasada?" e "formata o prazo em pt-BR".
import { estaAtrasada, formatarPrazo } from '../utils/tasks'
// Estilos exclusivos desta página (CSS Module).
import styles from '../styles/pages/DashboardPage.module.css'

/**
 * Nasce na Fase 6 — tela de resumo pra quem acabou de logar (novo destino
 * padrão pós-login/cadastro), separada de `/tasks`. Só LÊ: nenhum
 * criar/editar/excluir aqui, isso já existe e continua vivendo só em
 * `TasksPage` — repetir o formulário aqui seria aumentar escopo sem um
 * motivo real (é literalmente `<Link to="/tasks">`).
 *
 * O resumo e a lista de próximas tarefas são consultas distintas da API; os
 * indicadores não são mais recalculados no navegador.
 */
function DashboardPage() {
  // Quem está logado (para a saudação).
  const { usuario } = useAuth()
  const navigate = useNavigate()
  // A API fornece os indicadores do painel e a lista das próximas tarefas.
  const resumo = useResumo()
  const proximasTarefas = useTasks({ status: 'pendente', ordenarPor: 'prazo', limite: 5 })
  const carregando = resumo.carregando || proximasTarefas.carregando
  const erro = resumo.erro || proximasTarefas.erro

  function recarregar() {
    resumo.recarregar()
    proximasTarefas.recarregar()
  }

  // Primeiro nome: divide o nome completo nos espaços e pega o 1º pedaço. `?.`
  // evita erro se `usuario`/`nome` não existirem; `?? ''` dá um texto vazio.
  const primeiroNome = usuario?.nome?.split(' ')[0] ?? ''
  // Valores de segurança enquanto as respostas da API ainda não chegaram.
  const numeros = resumo.dado ?? { total: 0, pendentes: 0, concluidas: 0, atrasadas: 0 }
  const proximas = proximasTarefas.dado ?? []

  return (
    <div className={styles.wrapper}>
      <div className={styles.cabecalho}>
        <h1 className={styles.titulo}>Olá, {primeiroNome}!</h1>
        <p className={styles.subtitulo}>Aqui está um resumo das suas tarefas.</p>
      </div>

      {/* Enquanto carrega/erra, mostra o aviso; no caso feliz, mostra o painel. */}
      <PageStateBoundary
        carregando={carregando}
        erro={erro}
        recarregar={recarregar}
        mensagemCarregando="Carregando seu painel..."
      >
        {/* Quatro cartões de resumo. `tone` define a cor do ícone e do número. */}
        <div className={styles.stats}>
          <StatCard icon={ClipboardList} label="Total" value={numeros.total} />
          <StatCard icon={Clock} label="Pendentes" value={numeros.pendentes} tone="primary" />
          <StatCard icon={CheckCircle2} label="Concluídas" value={numeros.concluidas} tone="success" />
          <StatCard icon={AlertTriangle} label="Atrasadas" value={numeros.atrasadas} tone="danger" />
        </div>

        <Card className={styles.proximasCard}>
          <div className={styles.proximasCabecalho}>
            <h2 className={styles.proximasTitulo}>Próximas tarefas</h2>
            <Link to="/tasks" className={styles.verTodas}>
              Ver todas →
            </Link>
          </div>

          {/* Três situações possíveis (operador ternário encadeado):
           * 1) há próximas tarefas → lista;
           * 2) não há NENHUMA tarefa → convite para criar a primeira;
           * 3) há tarefas, mas nenhuma pendente → mensagem de "tudo em dia". */}
          {proximas.length > 0 ? (
            <ul className={styles.proximasLista}>
              {proximas.map((task) => (
                <li key={task.id} className={styles.proximaItem}>
                  <PriorityBadge prioridade={task.prioridade} />
                  <span className={styles.proximaTitulo}>{task.titulo}</span>
                  {/* Prazo (com ícone) só aparece se a tarefa tiver um. Atrasada
                   * ganha a classe vermelha e o ícone de alerta. */}
                  {task.prazo ? (
                    <span
                      className={`${styles.proximaPrazo} ${estaAtrasada(task) ? styles.proximaPrazoAtrasado : ''}`}
                    >
                      {estaAtrasada(task) ? (
                        <AlertTriangle size={14} aria-hidden="true" />
                      ) : (
                        <Calendar size={14} aria-hidden="true" />
                      )}
                      {formatarPrazo(task.prazo)}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : numeros.total === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="Você ainda não tem tarefas"
              description="Crie a primeira para começar a organizar seu dia."
              actionLabel="Criar tarefa"
              // O botão leva à página de tarefas, onde fica o formulário.
              onAction={() => navigate('/tasks')}
              // Dentro de um card que já tem um <h2>, o título precisa ser <h3>.
              titleAs="h3"
            />
          ) : (
            <EmptyState
              icon={PartyPopper}
              title="Tudo em dia!"
              description="Nenhuma tarefa pendente no momento."
              titleAs="h3"
            />
          )}
        </Card>
      </PageStateBoundary>
    </div>
  )
}

export { DashboardPage }
