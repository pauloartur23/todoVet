package br.edu.ufersa.todoVet.features.produto;

import br.edu.ufersa.todoVet.features.venda.VendaRepository;
import br.edu.ufersa.todoVet.shared.exception.ConflitoException;
import br.edu.ufersa.todoVet.shared.exception.OperacaoInvalidaException;
import org.springframework.stereotype.Service;

@Service
public class ProdutoDomainService {

    private final VendaRepository vendaRepository;
    private final ProdutoRepository produtoRepository;

    public ProdutoDomainService(VendaRepository vendaRepository, ProdutoRepository produtoRepository) {
        this.vendaRepository = vendaRepository;
        this.produtoRepository = produtoRepository;
    }

    public void validarExclusao(Long produtoId) {

        boolean possuiVenda = vendaRepository.findAll()
                .stream()
                .anyMatch(venda -> venda.getProdutoId().equals(produtoId));

        if (possuiVenda) {
            throw new OperacaoInvalidaException(
                    "Não é possível remover um produto que possui vendas registradas."
            );
        }
    }
    public void validarCodigoDisponivel(String codigo) {
        if (produtoRepository.existsByCodigoIgnoreCase(codigo.trim())) {
            throw new ConflitoException("Já existe um produto com este código.");
        }
    }

    public void validarCodigoDisponivel(String codigo, Long idAtual) {
        if (produtoRepository.existsByCodigoIgnoreCaseAndIdNot(codigo.trim(), idAtual)) {
            throw new ConflitoException("Já existe um produto com este código.");
        }
    }
}