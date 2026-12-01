
import { api } from './api.js';
import { listarPets } from './petService.js';
import { listarClientes } from './clienteService.js';
import { listarFuncionarios } from './funcionarioService.js';
import { chaveData } from '../utils/datas.js';

function normalizarStatus(status) {
    const valor = String(status ?? '').toUpperCase();

    if (valor === 'AGENDADO') return 'agendado';
    if (valor === 'CONCLUIDO' || valor === 'CONCLUÍDO') return 'concluido';
    if (valor === 'CANCELADO') return 'cancelado';

    return String(status ?? '').toLowerCase();
}

async function montar(lista) {
    const [pets, clientes, funcionarios] = await Promise.all([
        listarPets(),
        listarClientes(),
        listarFuncionarios(),
    ]);

    return lista.map((agendamento) => {
        const pet = pets.find(
            (p) => Number(p.id) === Number(agendamento.petId)
        );

        const tutor = clientes.find(
            (c) => Number(c.id) === Number(pet?.clienteId)
        );

        const veterinario = funcionarios.find(
            (f) => Number(f.id) === Number(agendamento.veterinarioId)
        );

        return {
            ...agendamento,
            petId: Number(agendamento.petId),
            veterinarioId: Number(agendamento.veterinarioId),
            petNome: agendamento.petNome ?? pet?.nome ?? '—',
            tutorNome: tutor?.nome ?? '—',
            veterinarioNome:
                agendamento.veterinarioNome ?? veterinario?.nome ?? '—',
            servico: agendamento.motivo ?? agendamento.servico ?? '',
            hora: String(agendamento.hora ?? '').slice(0, 5),
            status: normalizarStatus(agendamento.status),
        };
    }).sort((a, b) =>
        `${a.data} ${a.hora}`.localeCompare(`${b.data} ${b.hora}`)
    );
}

export async function listarAgendamentos() {
    const lista = await api('/agendamentos');
    return montar(lista);
}

export async function criarAgendamento(dados) {
    if (dados.data < chaveData(new Date())) {
        throw new Error('Não é possível agendar em uma data passada.');
    }

    const novo = await api('/agendamentos', {
        metodo: 'POST',
        corpo: {
            petId: Number(dados.petId),
            veterinarioId: Number(dados.veterinarioId),
            data: dados.data,
            hora: dados.hora,
            motivo: String(dados.servico ?? dados.motivo ?? '').trim(),
        },
    });

    const [completo] = await montar([novo]);
    return completo;
}

export async function cancelarAgendamento(id) {
    await api(`/agendamentos/${id}`, {
        metodo: 'DELETE',
    });
}

export async function concluirAgendamento(id) {
    await api(`/agendamentos/${id}/concluir`, {
        metodo: 'PATCH',
    });
}
