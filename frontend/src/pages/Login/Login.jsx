import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.js';
import './Login.css';

function Login() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(evento) {
        evento.preventDefault();
        setErro('');
        setCarregando(true);

        try {
            const usuario = await login(email, senha);

            if (!usuario) {
                setErro('Perfil de acesso não reconhecido.');
                return;
            }

            navigate('/dashboard');
        } catch (e) {
            setErro(e.status === 401 ? 'E-mail ou senha incorretos.' : e.message);
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="login-pagina">
            <form className="login-card" onSubmit={handleSubmit}>
                <h1>todoVet</h1>
                <p className="login-subtitulo">Entre na sua conta</p>

                {erro && <p className="login-erro">{erro}</p>}

                <div className="login-campo">
                    <label htmlFor="email">E-mail</label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="login-campo">
                    <label htmlFor="senha">Senha</label>
                    <input
                        id="senha"
                        type="password"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        required
                    />
                </div>

                <button type="submit" className="login-botao" disabled={carregando}>
                    {carregando ? 'Entrando...' : 'Entrar'}
                </button>
            </form>
        </div>
    );
}

export default Login;