import { api } from './api.js';
import { listarPets } from './petService.js';
import { listarFuncionarios } from './funcionarioService.js';

// No back só o ADMIN pode listar funcionários (SecurityConfig). Para os outros
// perfis a lista vem vazia e o nome do veterinário aparece como "—".
async function carregarFuncionarios() {
    try {
        return await listarFuncionarios();
    } catch {
        return [];
    }
}

function resolver(prontuario, pets, funcionarios) {
    const pet = pets.find((p) => p.id === prontuario.petId);
    const veterinario = funcionarios.find((f) => f.id === prontuario.veterinarioId);

    let veterinarioNome = veterinario?.nome;
    if (!veterinarioNome) {
        veterinarioNome = funcionarios.length === 0 ? '—' : 'Veterinário não encontrado';
    }

    return {
        ...prontuario,
        petNome: pet?.nome ?? 'Pet não encontrado',
        veterinarioNome,
        prescricao: prontuario.prescricao ?? '',
    };
}

// A API só tem GET /pets/{petId}/prontuarios, então buscamos pet por pet.
// Se isso ficar lento, peça ao back um GET /prontuarios que liste todos.
export async function listarProntuarios() {
    const [pets, funcionarios] = await Promise.all([listarPets(), carregarFuncionarios()]);
    const porPet = await Promise.all(pets.map((pet) => api(`/pets/${pet.id}/prontuarios`)));

    return porPet
        .flat()
        .map((p) => resolver(p, pets, funcionarios))
        .sort((a, b) => new Date(b.dataRegistro) - new Date(a.dataRegistro));
}

export async function registrarProntuario(dados) {
    const petId = Number(dados.petId);

    const salvo = await api(`/pets/${petId}/prontuarios`, {
        metodo: 'POST',
        corpo: {
            veterinarioId: Number(dados.veterinarioId),
            descricao: dados.descricao.trim(),
            prescricao: dados.prescricao?.trim() || null,
        },
    });

    const [pets, funcionarios] = await Promise.all([listarPets(), carregarFuncionarios()]);
    return resolver(salvo, pets, funcionarios);
}