package br.edu.ufersa.todoVet.features.vacina;

import br.edu.ufersa.todoVet.features.vacina.dtos.VacinaResponseDTO;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/vacinas")
public class VacinaListagemController {

    private final VacinaApplicationService applicationService;

    public VacinaListagemController(VacinaApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @GetMapping
    public ResponseEntity<List<VacinaResponseDTO>> listarTodas() {
        return ResponseEntity.ok(applicationService.listarTodas());
    }
}