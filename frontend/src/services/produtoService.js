import { api } from './api.js';

function deApi(p) {
    return {
        id: p.id,
        nome: p.nome,
        codigo: p.codigo ?? '',
        categoria: p.categoria ?? '',
        descricao: p.descricao ?? '',
        preco: Number(p.preco),
        estoque: p.quantidadeEstoque,
        estoqueMinimo: p.estoqueMinimo,
    };
}

function paraApi(dados) {
    return {
        nome: dados.nome.trim(),
        codigo: dados.codigo.trim(),
        categoria: dados.categoria.trim(),
        descricao: dados.descricao?.trim() || null,
        preco: Number(dados.preco),
        quantidadeEstoque: Number(dados.estoque),
        estoqueMinimo: Number(dados.estoqueMinimo),
    };
}

export async function listarProdutos() {
    const lista = await api('/produtos');
    return lista.map(deApi);
}

export async function cadastrarProduto(dados) {
    return deApi(await api('/produtos', { metodo: 'POST', corpo: paraApi(dados) }));
}

export async function atualizarProduto(id, dados) {
    return deApi(await api(`/produtos/${id}`, { metodo: 'PUT', corpo: paraApi(dados) }));
}

export async function excluirProduto(id) {
    await api(`/produtos/${id}`, { metodo: 'DELETE' });
}