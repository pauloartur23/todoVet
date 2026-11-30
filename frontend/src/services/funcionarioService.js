import { api } from './api.js';

function somenteNumeros(texto) {
    return String(texto ?? '').replace(/\D/g, '');
}

export async function listarFuncionarios() {
    return api('/funcionarios');
}

export async function cadastrarFuncionario(dados) {
    await api('/auth/register', {
        metodo: 'POST',
        corpo: {
            nome: dados.nome,
            email: dados.email.trim().toLowerCase(),
            password: dados.password,
            telefone: somenteNumeros(dados.telefone),
            cargo: dados.cargo,
        },
    });

    const lista = await listarFuncionarios();
    return lista.find((f) => f.email.toLowerCase() === dados.email.trim().toLowerCase());
}

export async function atualizarFuncionario(id, dados) {
    const resposta = await api(`/funcionarios/${id}`, {
        metodo: 'PUT',
        corpo: {
            nome: dados.nome,
            telefone: somenteNumeros(dados.telefone),
            cargo: dados.cargo,
        },
    });

    return resposta ?? api(`/funcionarios/${id}`);
}

export async function excluirFuncionario(id) {
    await api(`/funcionarios/${id}`, { metodo: 'DELETE' });
}