import { api, guardarToken, apagarToken } from './api.js';
import { PERFIS } from '../config/perfis.js';

const PERFIL_POR_ROLE = {
    ADMIN: PERFIS.ADMIN,
    USER: PERFIS.RECEPCIONISTA,
};

function lerPayload(token) {
    const parteCentral = token.split('.')[1];
    const base64 = parteCentral.replace(/-/g, '+').replace(/_/g, '/');
    const completo = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const binario = atob(completo);
    const bytes = Uint8Array.from(binario, (letra) => letra.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
}

export function usuarioDoToken(token) {
    const payload = lerPayload(token);
    const perfil = PERFIL_POR_ROLE[payload.role];

    if (!perfil) {
        return null;
    }

    return { email: payload.sub, perfil, expiraEm: payload.exp * 1000 };
}

export async function entrar(email, senha) {
    apagarToken();

    const { token } = await api('/auth/login', {
        metodo: 'POST',
        corpo: { email: email.trim(), password: senha },
    });

    const usuario = usuarioDoToken(token);

    if (usuario) {
        guardarToken(token);
    }

    return usuario;
}