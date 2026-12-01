package br.edu.ufersa.todoVet.features.produto.dtos;

import br.edu.ufersa.todoVet.features.produto.Produto;

import java.math.BigDecimal;

public record ProdutoResponseDTO(
        Long id,
        String nome,
        String descricao,
        BigDecimal preco,
        Integer quantidadeEstoque,
        String codigo,
        String categoria,
        Integer estoqueMinimo
) {
    public static ProdutoResponseDTO fromEntity(Produto produto) {
        return new ProdutoResponseDTO(
                produto.getId(),
                produto.getNome(),
                produto.getDescricao(),
                produto.getPreco(),
                produto.getQuantidadeEstoque(),
                produto.getCodigo(),
                produto.getCategoria(),
                produto.getEstoqueMinimo()
        );
    }
}