const BASE = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/+$/, '');
const CHAVE_TOKEN = 'todovet:token';

export const EVENTO_SESSAO_EXPIRADA = 'todovet:sessao-expirada';

export function lerToken() {
    return sessionStorage.getItem(CHAVE_TOKEN);
}

export function guardarToken(token) {
    sessionStorage.setItem(CHAVE_TOKEN, token);
}

export function apagarToken() {
    sessionStorage.removeItem(CHAVE_TOKEN);
}

export class ApiError extends Error {
    constructor(status, mensagem) {
        super(mensagem);
        this.status = status;
    }
}

function mensagemPadrao(status) {
    if (status >= 500) {
        return 'Servidor indisponível. Verifique se o backend está ligado.';
    }
    return 'Erro ao falar com o servidor.';
}

export async function api(caminho, { metodo = 'GET', corpo } = {}) {
    const cabecalhos = { 'Content-Type': 'application/json' };
    const token = lerToken();

    if (token) {
        cabecalhos.Authorization = `Bearer ${token}`;
    }

    let resposta;
    try {
        resposta = await fetch(BASE + caminho, {
            method: metodo,
            headers: cabecalhos,
            body: corpo ? JSON.stringify(corpo) : undefined,
        });
    } catch {
        throw new ApiError(0, 'Não foi possível conectar ao servidor.');
    }

    if (!resposta.ok) {
        let mensagem = mensagemPadrao(resposta.status);

        try {
            const problema = await resposta.json();
            mensagem = problema.detail || problema.title || mensagem;
        } catch {
            // a resposta de erro não veio em JSON, vale a mensagem padrão
        }

        if (resposta.status === 401 && token) {
            apagarToken();
            window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
        }

        throw new ApiError(resposta.status, mensagem);
    }

    const texto = await resposta.text();
    return texto ? JSON.parse(texto) : null;
}