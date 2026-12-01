import { api } from './api.js';

function somenteNumeros(texto) {
    return String(texto ?? '').replace(/\D/g, '');
}

function corpoCliente(dados) {
    return {
        nome: dados.nome.trim(),
        email: dados.email.trim().toLowerCase(),
        telefone: somenteNumeros(dados.telefone),
        endereco: dados.endereco.trim(),
    };
}

export async function listarClientes() {
    return api('/clientes');
}

export async function cadastrarCliente(dados) {
    return api('/clientes', { metodo: 'POST', corpo: corpoCliente(dados) });
}

export async function atualizarCliente(id, dados) {
    return api(`/clientes/${id}`, { metodo: 'PUT', corpo: corpoCliente(dados) });
}

export async function excluirCliente(id) {
    await api(`/clientes/${id}`, { metodo: 'DELETE' });
}