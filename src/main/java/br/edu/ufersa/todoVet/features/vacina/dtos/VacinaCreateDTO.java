package br.edu.ufersa.todoVet.features.vacina.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;

import java.time.LocalDate;

public record VacinaCreateDTO(
        @NotBlank(message = "O nome da vacina é obrigatório.")
        String nome,

        @NotNull(message = "A data de aplicação é obrigatória.")
        @PastOrPresent(message = "A data de aplicação não pode ser no futuro.")
        LocalDate dataAplicacao,

        LocalDate proximaDose,
        String lote,
        String veterinarioResponsavel
) {
}