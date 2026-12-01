import { useState, useEffect } from 'react';
import { Search, Plus } from 'lucide-react';
import { listarVacinas, cadastrarVacina, atualizarProximaDose, excluirVacina } from '../../services/vacinaService.js';
import { listarFuncionarios } from '../../services/funcionarioService.js';
import '../Tela.css';
import { listarPets } from '../../services/petService.js';
import { listarClientes } from '../../services/clienteService.js';
import { chaveData } from '../../utils/datas.js';
import ModalConfirmacao from '../../UI/ModalConfirmacao.jsx';

const formVazio = {
    petId: '',
    vacina: '',
    aplicacao: '',
    proximaDose: '',
    lote: '',
    veterinario: '',
};

const rotulos = { vencida: 'Vencida', avencer: 'A vencer', emdia: 'Em dia' };

function situacao(v) {
    if (!v.proximaDose) return 'emdia';
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const proxima = new Date(v.proximaDose + 'T00:00:00');
    const dias = Math.round((proxima - hoje) / 86400000);

    if (dias < 0) return 'vencida';
    if (dias <= 30) return 'avencer';
    return 'emdia';
}

function dataBR(iso) {
    const [ano, mes, dia] = iso.split('-');
    return `${dia}/${mes}/${ano}`;
}

function Vacinas() {
    const [vacinas, setVacinas] = useState([]);
    const [funcionarios, setFuncionarios] = useState([]);
    const [form, setForm] = useState(formVazio);
    const [filtro, setFiltro] = useState('todos');
    const [busca, setBusca] = useState('');
    const [mostrarForm, setMostrarForm] = useState(false);
    const [pets, setPets] = useState([]);
    const [clientes, setClientes] = useState([]);
    const [erro, setErro] = useState('');
    const [editando, setEditando] = useState(null);
    const [vacinaParaExcluir, setVacinaParaExcluir] = useState(null);

    useEffect(() => {
        Promise.all([listarVacinas(), listarPets(), listarClientes(), listarFuncionarios()])
            .then(([listaVacinas, listaPets, listaClientes, listaFuncionarios]) => {
                setVacinas(listaVacinas);
                setPets(listaPets);
                setClientes(listaClientes);
                setFuncionarios(listaFuncionarios);
            })
            .catch((err) => setErro(err.message));
    }, []);

    const veterinarios = funcionarios.filter((f) => f.cargo === 'VETERINARIO');

    function nomeTutor(pet) {
        return clientes.find((c) => c.id === pet.clienteId)?.nome ?? '—';
    }
    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function fecharForm() {
        setForm(formVazio);
        setEditando(null);
        setMostrarForm(false);
    }

    function abrirNovo() {
        setErro('');
        setForm(formVazio);
        setEditando(null);
        setMostrarForm(true);
    }

    function alternarForm() {
        if (mostrarForm) {
            fecharForm();
        } else {
            abrirNovo();
        }
    }

    function iniciarEdicao(v) {
        setErro('');
        setForm({
            petId: v.petId,
            vacina: v.vacina,
            aplicacao: v.aplicacao,
            proximaDose: v.proximaDose || '',
            lote: v.lote || '',
            veterinario: v.veterinario || '',
        });
        setEditando(v);
        setMostrarForm(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setErro('');
        try {
            if (editando) {
                const atualizada = await atualizarProximaDose(editando.petId, editando.id, form.proximaDose);
                setVacinas(vacinas.map((v) => (v.id === editando.id ? atualizada : v)));
            } else {
                const nova = await cadastrarVacina(form);
                setVacinas([...vacinas, nova]);
            }
            fecharForm();
        } catch (err) {
            setErro(err.message);
        }
    }

    function pedirExclusao(v) {
        setErro('');
        setVacinaParaExcluir(v);
    }

    async function confirmarExclusao() {
        const vacina = vacinaParaExcluir;
        setVacinaParaExcluir(null);
        try {
            await excluirVacina(vacina.petId, vacina.id);
            setVacinas(vacinas.filter((v) => v.id !== vacina.id));
        } catch (err) {
            setErro(err.message);
        }
    }

    const grupos = [
        { chave: 'todos', titulo: 'Todas', lista: vacinas },
        { chave: 'vencida', titulo: 'Vencidas', lista: vacinas.filter((v) => situacao(v) === 'vencida') },
        { chave: 'avencer', titulo: 'A vencer', lista: vacinas.filter((v) => situacao(v) === 'avencer') },
    ];

    const termo = busca.toLowerCase();
    const visiveis = vacinas
        .filter((v) => filtro === 'todos' || situacao(v) === filtro)
        .filter(
            (v) =>
                v.pet.toLowerCase().includes(termo) ||
                v.vacina.toLowerCase().includes(termo) ||
                v.veterinario.toLowerCase().includes(termo)
        );

    return (
        <>
            <div className="tela-cabecalho">
                <div>
                    <h1>Vacinas</h1>
                    <p className="tela-subtitulo">Controle de vacinação dos pets da clínica</p>
                </div>
                <button className="tela-botao" onClick={alternarForm}>
                    <Plus size={18} />
                    Nova vacina
                </button>
            </div>

            {erro && <p className="tela-erro">{erro}</p>}

            {mostrarForm && (
                <form className="tela-form" onSubmit={handleSubmit}>
                    <div className="tela-campo">
                        <label htmlFor="petId">Pet</label>
                        <select
                            id="petId"
                            name="petId"
                            value={form.petId}
                            onChange={handleChange}
                            disabled={editando !== null}
                            required
                        >
                            <option value="">Selecione um pet</option>
                            {pets.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.nome} · {nomeTutor(p)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="tela-campo">
                        <label htmlFor="vacina">Vacina</label>
                        <input
                            id="vacina"
                            name="vacina"
                            value={form.vacina}
                            onChange={handleChange}
                            disabled={editando !== null}
                            required
                        />
                    </div>

                    <div className="tela-campo">
                        <label htmlFor="aplicacao">Data de aplicação</label>
                        <input
                            id="aplicacao"
                            name="aplicacao"
                            type="date"
                            max={chaveData(new Date())}
                            value={form.aplicacao}
                            onChange={handleChange}
                            disabled={editando !== null}
                            required
                        />
                    </div>

                    <div className="tela-campo">
                        <label htmlFor="proximaDose">Próxima dose (opcional)</label>
                        <input
                            id="proximaDose"
                            name="proximaDose"
                            type="date"
                            min={form.aplicacao || undefined}
                            value={form.proximaDose}
                            onChange={handleChange}
                        />
                        {editando && (
                            <p className="tela-subtitulo">Deixe em branco se não há mais doses.</p>
                        )}
                    </div>

                    <div className="tela-campo">
                        <label htmlFor="lote">Lote (opcional)</label>
                        <input
                            id="lote"
                            name="lote"
                            value={form.lote}
                            onChange={handleChange}
                            disabled={editando !== null}
                        />
                    </div>

                    <div className="tela-campo">
                        <label htmlFor="veterinario">Veterinário</label>
                        <select
                            id="veterinario"
                            name="veterinario"
                            value={form.veterinario}
                            onChange={handleChange}
                            disabled={editando !== null}
                            required
                        >
                            <option value="">Selecione...</option>
                            {veterinarios.map((vet) => (
                                <option key={vet.id} value={vet.nome}>
                                    {vet.nome}
                                </option>
                            ))}
                        </select>
                        {veterinarios.length === 0 && (
                            <p className="tela-subtitulo">
                                Nenhum veterinário disponível. Peça ao administrador para cadastrar em Funcionários.
                            </p>
                        )}
                    </div>

                    <button type="submit" className="tela-botao">
                        {editando ? 'Salvar alterações' : 'Salvar'}
                    </button>
                </form>
            )}

            <div className="tela-filtros">
                {grupos.map((g) => (
                    <button
                        key={g.chave}
                        className={`tela-filtro tela-filtro-${g.chave} ${filtro === g.chave ? 'ativo' : ''}`}
                        onClick={() => setFiltro(g.chave)}
                    >
                        <p className="tela-filtro-titulo">{g.titulo}</p>
                        <p className="tela-filtro-valor">{g.lista.length} vacinas</p>
                    </button>
                ))}
            </div>

            <div className="tela-busca">
                <Search size={18} />
                <input
                    placeholder="Pet, vacina ou veterinário"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                />
            </div>

            <div className="tela-tabela-caixa">
                <table className="tela-tabela">
                    <thead>
                    <tr>
                        <th>Pet</th>
                        <th>Vacina</th>
                        <th>Aplicação</th>
                        <th>Próxima dose</th>
                        <th>Veterinário</th>
                        <th>Situação</th>
                        <th>Ações</th>
                    </tr>
                    </thead>
                    <tbody>
                    {visiveis.map((v) => (
                        <tr key={v.id}>
                            <td>{v.pet}</td>
                            <td>{v.vacina}</td>
                            <td>{dataBR(v.aplicacao)}</td>
                            <td>{v.proximaDose ? dataBR(v.proximaDose) : '—'}</td>
                            <td>{v.veterinario || '—'}</td>
                            <td>
                                <span className={`selo selo-${situacao(v)}`}>{rotulos[situacao(v)]}</span>
                            </td>
                            <td>
                                <div className="tela-acoes">
                                    <button className="tela-botao-pequeno" onClick={() => iniciarEdicao(v)}>
                                        Atualizar dose
                                    </button>
                                    <button className="tela-botao-perigo" onClick={() => pedirExclusao(v)}>
                                        Excluir
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    {visiveis.length === 0 && (
                        <tr>
                            <td colSpan={7} className="tela-vazio">Nenhuma vacina encontrada</td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            <ModalConfirmacao
                aberto={vacinaParaExcluir !== null}
                onConfirmar={confirmarExclusao}
                onCancelar={() => setVacinaParaExcluir(null)}
            />
        </>
    );
}

export default Vacinas;