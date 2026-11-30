import { useState, useEffect } from 'react';
import { AuthContext } from './AuthContext.js';
import { entrar, usuarioDoToken } from '../services/authService.js';
import { lerToken, apagarToken, EVENTO_SESSAO_EXPIRADA } from '../services/api.js';

function lerSessao() {
    const token = lerToken();

    if (!token) {
        return null;
    }

    try {
        const usuario = usuarioDoToken(token);

        if (usuario && usuario.expiraEm > Date.now()) {
            return usuario;
        }
    } catch {
        // token mal formado
    }

    apagarToken();
    return null;
}

function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(lerSessao);

    useEffect(() => {
        function aoExpirar() {
            setUsuario(null);
        }

        window.addEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
        return () => window.removeEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
    }, []);

    async function login(email, senha) {
        const logado = await entrar(email, senha);
        setUsuario(logado);
        return logado;
    }

    function sair() {
        apagarToken();
        setUsuario(null);
    }

    return (
        <AuthContext.Provider value={{ usuario, login, sair }}>
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;