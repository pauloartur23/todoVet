package br.edu.ufersa.todoVet.features.pet;

import br.edu.ufersa.todoVet.features.agendamento.AgendamentoRepository;
import br.edu.ufersa.todoVet.shared.exception.ConflitoException;
import br.edu.ufersa.todoVet.shared.exception.OperacaoInvalidaException;
import org.springframework.stereotype.Service;

@Service
public class PetDomainService {

    private final PetRepository petRepository;
    private final AgendamentoRepository agendamentoRepository;

    public PetDomainService(PetRepository petRepository, AgendamentoRepository agendamentoRepository) {
        this.petRepository = petRepository;
        this.agendamentoRepository = agendamentoRepository;
    }

    public void validarUnicidade(Long clienteId, String nome, String especie) {
        if (petRepository.existsByClienteIdAndNomeIgnoreCaseAndEspecieIgnoreCase(clienteId, nome.trim(), especie.trim())) {
            throw new ConflitoException(
                    "O cliente já possui um pet com o nome '" + nome + "' e espécie '" + especie + "'."
            );
        }
    }
    public void validarExclusao(Long petId) {
        if (agendamentoRepository.existsByPetId(petId)) {
            throw new OperacaoInvalidaException("Não é possível remover um pet que possui agendamentos.");
        }
    }
}