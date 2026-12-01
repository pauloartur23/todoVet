import { api } from './api.js';

export async function listarPets() {
    return api('/pets');
}

export async function cadastrarPet(dados) {
    return api('/pets', {
        metodo: 'POST',
        corpo: {
            clienteId: Number(dados.clienteId),
            nome: dados.nome.trim(),
            especie: dados.especie.trim(),
            raca: dados.raca?.trim() || null,
            dataNascimento: dados.dataNascimento || null,
        },
    });
}

export async function atualizarPet(id, dados) {
    return api(`/pets/${id}`, {
        metodo: 'PUT',
        corpo: {
            nome: dados.nome.trim(),
            raca: dados.raca?.trim() || null,
            dataNascimento: dados.dataNascimento || null,
        },
    });
}

export async function excluirPet(id) {
    await api(`/pets/${id}`, { metodo: 'DELETE' });
}