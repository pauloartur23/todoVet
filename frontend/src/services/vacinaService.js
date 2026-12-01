import { api } from './api.js';
import { listarPets } from './petService.js';
import { listarClientes } from './clienteService.js';

async function montar(lista) {
    const [pets, clientes] = await Promise.all([listarPets(), listarClientes()]);

    return lista.map((v) => {
        const pet = pets.find((p) => p.id === v.petId);
        const tutor = clientes.find((c) => c.id === pet?.clienteId);

        return {
            id: v.id,
            petId: v.petId,
            pet: pet?.nome ?? '—',
            tutor: tutor?.nome ?? '—',
            vacina: v.nome,
            aplicacao: v.dataAplicacao,
            proximaDose: v.proximaDose,
            lote: v.lote ?? '',
            veterinario: v.veterinarioResponsavel ?? '',
        };
    });
}

export async function listarVacinas() {
    return montar(await api('/vacinas'));
}

export async function cadastrarVacina(dados) {
    const criada = await api(`/pets/${Number(dados.petId)}/vacinas`, {
        metodo: 'POST',
        corpo: {
            nome: dados.vacina.trim(),
            dataAplicacao: dados.aplicacao,
            proximaDose: dados.proximaDose || null,
            lote: dados.lote?.trim() || null,
            veterinarioResponsavel: dados.veterinario,
        },
    });

    const [completa] = await montar([criada]);
    return completa;
}

export async function atualizarProximaDose(petId, vacinaId, proximaDose) {
    const atualizada = await api(`/pets/${petId}/vacinas/${vacinaId}`, {
        metodo: 'PATCH',
        corpo: { proximaDose: proximaDose || null },
    });

    const [completa] = await montar([atualizada]);
    return completa;
}

export async function excluirVacina(petId, vacinaId) {
    await api(`/pets/${petId}/vacinas/${vacinaId}`, { metodo: 'DELETE' });
}