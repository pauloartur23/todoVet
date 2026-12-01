import { useState, useEffect } from 'react';
import { Search, Plus } from 'lucide-react';
import {
    FORMAS,
    carregarPagamentos,
    cadastrarPagamento,
    estornarPagamento,
} from '../../services/pagamentoService.js';
import ModalConfirmacao from '../../UI/ModalConfirmacao.jsx';
import '../Tela.css';

const formVazio = {
    agendamentoId: '',
    valor: '',
    forma: 'PIX',
};

const rotulos = { confirmado: 'Confirmado', estornado: 'Estornado' };

// Reaproveita as classes de cor que já existem no Tela.css
const classeSelo = { confirmado: 'pago', estornado: 'atrasado' };

function situacao(p) {
    return p.status === 'ESTORNADO' ? 'estornado' : 'confirmado';
}

function dinheiro(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function dataHoraBR(iso) {
    return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

function soma(lista) {
    return lista.reduce((total, p) => total + p.valor, 0);
}

function Pagamentos() {
    const [pagamentos, setPagamentos] = useState([]);
    const [agendamentos, setAgendamentos] = useState([]);
    const [form, setForm] = useState(formVazio);
    const [filtro, setFiltro] = useState('todos');
    const [busca, setBusca] = useState('');
    const [mostrarForm, setMostrarForm] = useState(false);
    const [erro, setErro] = useState('');
    const [paraEstornar, setParaEstornar] = useState(null);

    useEffect(() => {
        carregarPagamentos()
            .then(({ pagamentos: lista, agendamentos: ags }) => {
                setPagamentos(lista);
                setAgendamentos(ags);
            })
            .catch((err) => setErro(err.message));
    }, []);

    // Não faz sentido cobrar um atendimento cancelado
    const agendamentosCobraveis = agendamentos.filter((a) => a.status !== 'CANCELADO');

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function alternarForm() {
        setErro('');
        setForm(formVazio);
        setMostrarForm(!mostrarForm);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setErro('');
        try {
            const agendamento = agendamentos.find((a) => a.id === Number(form.agendamentoId));
            const novo = await cadastrarPagamento(form, agendamento);
            setPagamentos([novo, ...pagamentos]);
            setForm(formVazio);
            setMostrarForm(false);
        } catch (err) {
            setErro(err.message);
        }
    }

    async function confirmarEstorno() {
        const alvo = paraEstornar;
        setParaEstornar(null);
        setErro('');
        try {
            await estornarPagamento(alvo);
            setPagamentos(pagamentos.map((p) => (p.id === alvo.id ? { ...p, status: 'ESTORNADO' } : p)));
        } catch (err) {
            setErro(err.message);
        }
    }

    const confirmados = pagamentos.filter((p) => situacao(p) === 'confirmado');
    const estornados = pagamentos.filter((p) => situacao(p) === 'estornado');

    // "classe" escolhe a cor do filtro entre as que já existem no Tela.css.
    // O total de "Todos" e de "Confirmados" soma só o que realmente entrou.
    const grupos = [
        { chave: 'todos', classe: 'todos', titulo: 'Todos', lista: pagamentos, total: soma(confirmados) },
        { chave: 'confirmado', classe: 'todos', titulo: 'Confirmados', lista: confirmados, total: soma(confirmados) },
        { chave: 'estornado', classe: 'atrasado', titulo: 'Estornados', lista: estornados, total: soma(estornados) },
    ];

    const termo = busca.toLowerCase();
    const visiveis = pagamentos
        .filter((p) => filtro === 'todos' || situacao(p) === filtro)
        .filter((p) => p.cliente.toLowerCase().includes(termo) || p.descricao.toLowerCase().includes(termo));

    return (
        <>
            <div className="tela-cabecalho">
                <div>
                    <h1>Pagamentos</h1>
                    <p className="tela-subtitulo">Pagamentos recebidos pelos atendimentos da clínica</p>
                </div>
                <button className="tela-botao" onClick={alternarForm}>
                    <Plus size={18} />
                    Novo pagamento
                </button>
            </div>

            {erro && <p className="tela-erro">{erro}</p>}

            {mostrarForm && (
                <form className="tela-form" onSubmit={handleSubmit}>
                    <div className="tela-campo tela-campo-largo">
                        <label htmlFor="agendamentoId">Atendimento</label>
                        <select
                            id="agendamentoId"
                            name="agendamentoId"
                            value={form.agendamentoId}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Selecione um agendamento</option>
                            {agendamentosCobraveis.map((a) => (
                                <option key={a.id} value={a.id}>
                                    {a.rotulo} (tutor: {a.tutorNome})
                                </option>
                            ))}
                        </select>
                        {agendamentosCobraveis.length === 0 && (
                            <p className="tela-subtitulo">
                                Nenhum agendamento disponível. Cadastre um agendamento antes de registrar o pagamento.
                            </p>
                        )}
                    </div>

                    <div className="tela-campo">
                        <label htmlFor="valor">Valor (R$)</label>
                        <input
                            id="valor"
                            name="valor"
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={form.valor}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="tela-campo">
                        <label htmlFor="forma">Forma de pagamento</label>
                        <select id="forma" name="forma" value={form.forma} onChange={handleChange}>
                            {FORMAS.map((f) => (
                                <option key={f.valor} value={f.valor}>{f.rotulo}</option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" className="tela-botao">Salvar</button>
                </form>
            )}

            <div className="tela-filtros">
                {grupos.map((g) => (
                    <button
                        key={g.chave}
                        className={`tela-filtro tela-filtro-${g.classe} ${filtro === g.chave ? 'ativo' : ''}`}
                        onClick={() => setFiltro(g.chave)}
                    >
                        <p className="tela-filtro-titulo">{g.titulo}</p>
                        <p className="tela-filtro-valor">{dinheiro(g.total)}</p>
                        <p className="tela-filtro-qtd">{g.lista.length} pagamentos</p>
                    </button>
                ))}
            </div>

            <div className="tela-busca">
                <Search size={18} />
                <input
                    placeholder="Tutor ou atendimento"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                />
            </div>

            <div className="tela-tabela-caixa">
                <table className="tela-tabela">
                    <thead>
                    <tr>
                        <th>Tutor</th>
                        <th>Atendimento</th>
                        <th>Pago em</th>
                        <th>Forma</th>
                        <th>Valor</th>
                        <th>Situação</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {visiveis.map((p) => (
                        <tr key={p.id}>
                            <td>{p.cliente}</td>
                            <td>{p.descricao}</td>
                            <td>{dataHoraBR(p.dataPagamento)}</td>
                            <td>{p.forma}</td>
                            <td>{dinheiro(p.valor)}</td>
                            <td>
                                <span className={`selo selo-${classeSelo[situacao(p)]}`}>{rotulos[situacao(p)]}</span>
                            </td>
                            <td>
                                {situacao(p) === 'confirmado' && (
                                    <button
                                        className="tela-botao-pequeno tela-botao-perigo"
                                        onClick={() => setParaEstornar(p)}
                                    >
                                        Estornar
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                    {visiveis.length === 0 && (
                        <tr>
                            <td colSpan={7} className="tela-vazio">Nenhum pagamento encontrado</td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            <ModalConfirmacao
                aberto={paraEstornar !== null}
                titulo="Estornar pagamento"
                mensagem={
                    paraEstornar
                        ? `Estornar o pagamento de ${dinheiro(paraEstornar.valor)} de ${paraEstornar.cliente}? Essa ação não pode ser desfeita.`
                        : ''
                }
                textoConfirmar="Estornar"
                onConfirmar={confirmarEstorno}
                onCancelar={() => setParaEstornar(null)}
            />
        </>
    );
}

export default Pagamentos;