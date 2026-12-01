import { listarAgendamentos } from './agendamentoService.js';
import { chaveData } from '../utils/datas.js';
import { listarPets } from './petService.js';
import { listarVacinas } from './vacinaService.js';
import { listarProdutos } from './produtoService.js';
import { carregarPagamentos } from './pagamentoService.js';
import { listarVendas } from './vendaService.js';

export async function obterResumo() {
    const hoje = chaveData(new Date());
    const [agendamentos, pets, vacinas, produtos, { pagamentos }, vendas] = await Promise.all([
        listarAgendamentos(),
        listarPets(),
        listarVacinas(),
        listarProdutos(),
        carregarPagamentos(),
        listarVendas(),
    ]);

    const doDia = agendamentos.filter(
        (a) => a.data === hoje && a.status !== 'cancelado'
    );

    const concluidas = doDia.filter((a) => a.status === 'concluido').length;
    const pendentesAgendamento = doDia.length - concluidas;

    const vacinasComProximaDose = vacinas.filter((v) => Boolean(v.proximaDose));
    const vacinasVencidas = vacinasComProximaDose.filter((v) => v.proximaDose < hoje).length;
    const totalVacinasPendentes = vacinasComProximaDose.length;

    const produtosReposicao = produtos.filter(
        (p) => p.estoqueMinimo != null && Number(p.estoque) <= Number(p.estoqueMinimo)
    );
    const qtdReposicao = produtosReposicao.length;

    const faturamentoVendasHoje = vendas
        .filter((v) => String(v.data ?? '').slice(0, 10) === hoje)
        .reduce((acc, v) => acc + Number(v.valorTotal || 0), 0);

    const faturamentoPagamentosHoje = pagamentos
        .filter(
            (p) =>
                p.status === 'CONFIRMADO' &&
                String(p.dataPagamento ?? '').slice(0, 10) === hoje
        )
        .reduce((acc, p) => acc + Number(p.valor || 0), 0);

    const faturamentoHoje = faturamentoVendasHoje + faturamentoPagamentosHoje;
    const faturamentoFormatado = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(faturamentoHoje);

    const agendamentosPagosIds = new Set(
        pagamentos
            .filter((p) => p.status === 'CONFIRMADO')
            .map((p) => p.agendamentoId)
    );

    const agendamentosSemPagamento = agendamentos.filter(
        (a) => a.status === 'concluido' && !agendamentosPagosIds.has(a.id)
    ).length;

    const indicadores = [
        {
            chave: 'consultas',
            titulo: 'Consultas hoje',
            valor: String(doDia.length),
            detalhe: `${concluidas} concluídas · ${pendentesAgendamento} a atender`,
            tendencia: 'alta',
        },
        {
            chave: 'faturamento',
            titulo: 'Faturamento do dia',
            valor: faturamentoFormatado,
            detalhe: 'Vendas e pagamentos de hoje',
            tendencia: 'alta',
        },
        {
            chave: 'pets',
            titulo: 'Pets cadastrados',
            valor: String(pets.length),
            detalhe: 'Total na clínica',
            tendencia: 'alta',
        },
        {
            chave: 'vacinas',
            titulo: 'Vacinas pendentes',
            valor: String(totalVacinasPendentes),
            detalhe:
                vacinasVencidas > 0
                    ? `${vacinasVencidas} já vencidas`
                    : 'Nenhuma vencida',
            tendencia: vacinasVencidas > 0 ? 'atencao' : 'normal',
        },
    ];

    const alertas = [
        {
            chave: 'estoque',
            texto:
                qtdReposicao === 1
                    ? '1 produto precisa de reposição'
                    : `${qtdReposicao} produtos precisam de reposição`,
            caminho: '/produtos',
        },
        {
            chave: 'vacinas',
            texto:
                vacinasVencidas === 1
                    ? '1 vacina com a próxima dose vencida'
                    : `${vacinasVencidas} vacinas com a próxima dose vencida`,
            caminho: '/vacinas',
        },
        {
            chave: 'pagamentos',
            texto:
                agendamentosSemPagamento === 0
                    ? 'Nenhum atendimento concluído pendente de pagamento'
                    : agendamentosSemPagamento === 1
                        ? '1 atendimento concluído sem pagamento confirmado'
                        : `${agendamentosSemPagamento} atendimentos concluídos sem pagamento confirmado`,
            caminho: '/pagamentos',
        },
    ];

    const proximosAgendamentos = doDia
        .filter((a) => a.status === 'agendado')
        .map((a) => ({
            id: a.id,
            hora: a.hora,
            pet: a.petNome,
            tutor: a.tutorNome,
            servico: a.servico,
            status: a.status,
        }));

    const rotulosDias = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const contagemPorDia = Array(7).fill(0);

    const agora = new Date();
    const inicioSemana = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - agora.getDay());
    const fimSemana = new Date(inicioSemana.getFullYear(), inicioSemana.getMonth(), inicioSemana.getDate() + 6);

    const chaveInicio = chaveData(inicioSemana);
    const chaveFim = chaveData(fimSemana);

    agendamentos.forEach((a) => {
        if (!a.data || a.status === 'cancelado') return;
        if (a.data < chaveInicio || a.data > chaveFim) return;

        const [ano, mes, dia] = a.data.split('-').map(Number);
        const dataLocal = new Date(ano, mes - 1, dia);
        contagemPorDia[dataLocal.getDay()] += 1;
    });

    const consultasSemana = rotulosDias.map((rotulo, idx) => ({
        rotulo,
        valor: contagemPorDia[idx],
    }));

    return {
        indicadores,
        alertas,
        proximosAgendamentos,
        consultasSemana,
    };
}