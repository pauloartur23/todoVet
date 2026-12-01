import { api } from './api.js';

// A API devolve clienteNome, produtoNome e valorTotal já calculados pelo back
// (VendaDomainService), então aqui só ajustamos tipos e ordem.
function deApi(v) {
    return { ...v, valorTotal: Number(v.valorTotal) };
}

export async function listarVendas() {
    const lista = await api('/vendas');
    return lista.map(deApi).sort((a, b) => new Date(b.data) - new Date(a.data));
}

export async function registrarVenda(dados) {
    const venda = await api('/vendas', {
        metodo: 'POST',
        corpo: {
            clienteId: Number(dados.clienteId),
            produtoId: Number(dados.produtoId),
            quantidade: Number(dados.quantidade),
        },
    });

    return deApi(venda);
}