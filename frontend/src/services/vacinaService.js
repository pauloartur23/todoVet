let vacinas = [
    { id: 1, pet: 'Thor', vacina: 'V10', aplicacao: '2025-11-10', proximaDose: '2026-11-10', veterinarioId: 2 },
    { id: 2, pet: 'Mel', vacina: 'Antirrábica', aplicacao: '2025-12-01', proximaDose: '2026-12-01', veterinarioId: 3 },
    { id: 3, pet: 'Bolt', vacina: 'V8', aplicacao: '2026-09-20', proximaDose: '2027-09-20', veterinarioId: 2 },
    { id: 4, pet: 'Luna', vacina: 'Giárdia', aplicacao: '2026-02-10', proximaDose: '2026-10-10', veterinarioId: 4 },
    { id: 5, pet: 'Nina', vacina: 'Gripe canina', aplicacao: '2026-10-30', proximaDose: '2027-10-30', veterinarioId: 3 },
    { id: 6, pet: 'Rex', vacina: 'Antirrábica', aplicacao: '2025-12-10', proximaDose: '2026-12-10', veterinarioId: 4 },
];

export async function listarVacinas() {
    return [...vacinas];
}

export async function cadastrarVacina(dados) {
    const nova = {
        ...dados,
        id: Date.now(),
        veterinarioId: Number(dados.veterinarioId),
    };
    vacinas = [...vacinas, nova];
    return nova;
}