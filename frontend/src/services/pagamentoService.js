import { api } from './api.js';
import { listarPets } from './petService.js';
import { listarClientes } from './clienteService.js';

// Valores do enum FormaPagamento do back, com o texto mostrado na tela.
export const FORMAS = [
    { valor: 'PIX', rotulo: 'PIX' },
    { valor: 'CARTAO_CREDITO', rotulo: 'Cartão de crédito' },
    { valor: 'CARTAO_DEBITO', rotulo: 'Cartão de débito' },
    { valor: 'DINHEIRO', rotulo: 'Dinheiro' },
];

function rotuloForma(valor) {
    return FORMAS.find((f) => f.valor === valor)?.rotulo ?? valor;
}

function dataBR(iso) {
    const [ano, mes, dia] = iso.split('-');
    return `${dia}/${mes}/${ano}`;
}

// Junta o agendamento com o nome do tutor (o back só devolve o nome do pet).
function descreverAgendamento(agendamento, pets, clientes) {
    const pet = pets.find((p) => p.id === agendamento.petId);
    const tutor = clientes.find((c) => c.id === pet?.clienteId);

    return {
        id: agendamento.id,
        status: agendamento.status,
        petNome: agendamento.petNome,
        tutorNome: tutor?.nome ?? '—',
        motivo: agendamento.motivo,
        rotulo: `${dataBR(agendamento.data)} ${String(agendamento.hora).slice(0, 5)} · ${agendamento.petNome} · ${agendamento.motivo}`,
    };
}

function montarLinha(pagamento, agendamento) {
    return {
        id: pagamento.id,
        agendamentoId: pagamento.agendamentoId,
        cliente: agendamento?.tutorNome ?? '—',
        descricao: agendamento ? `${agendamento.motivo} - ${agendamento.petNome}` : `Agendamento ${pagamento.agendamentoId}`,
        valor: Number(pagamento.valor),
        forma: rotuloForma(pagamento.formaPagamento),
        status: pagamento.status, // CONFIRMADO ou ESTORNADO
        dataPagamento: pagamento.dataPagamento,
    };
}

// A API só tem GET /agendamentos/{id}/pagamentos, então buscamos agendamento por agendamento.
// Se isso ficar lento, peça ao back um GET /pagamentos que liste todos.
// Devolve também os agendamentos, que a tela usa no formulário de novo pagamento.
export async function carregarPagamentos() {
    const [lista, pets, clientes] = await Promise.all([
        api('/agendamentos'),
        listarPets(),
        listarClientes(),
    ]);

    const agendamentos = lista.map((a) => descreverAgendamento(a, pets, clientes));

    const porAgendamento = await Promise.all(
        agendamentos.map(async (ag) => {
            const pagamentos = await api(`/agendamentos/${ag.id}/pagamentos`);
            return pagamentos.map((p) => montarLinha(p, ag));
        })
    );

    const pagamentos = porAgendamento
        .flat()
        .sort((a, b) => new Date(b.dataPagamento) - new Date(a.dataPagamento));

    return { pagamentos, agendamentos };
}

export async function cadastrarPagamento(dados, agendamento) {
    const salvo = await api(`/agendamentos/${Number(dados.agendamentoId)}/pagamentos`, {
        metodo: 'POST',
        corpo: {
            valor: Number(dados.valor),
            formaPagamento: dados.forma,
        },
    });

    return montarLinha(salvo, agendamento);
}

// O back não apaga o pagamento: o DELETE muda o status para ESTORNADO.
export async function estornarPagamento(pagamento) {
    await api(`/agendamentos/${pagamento.agendamentoId}/pagamentos/${pagamento.id}`, {
        metodo: 'DELETE',
    });
}