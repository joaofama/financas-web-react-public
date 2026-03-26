export interface DespesaFixa {
  uuid: string;
  valor: number;
  diaVencimento: number;
  dataCriacao: string;

  // Campos de Categoria (Subcategoria)
  categoriaUuid: string;
  categoriaNome: string;
  categoriaIcone: string;

  // Novos campos que vieram no seu ajuste de endpoint
  categoriaPaiNome: string;
  categoriaPaiIcone: string;
}

export interface DespesaFixaResponse {
  items: DespesaFixa[];
  totalItems: number;
  totalPages: number;
  page: number;
  pageSize: number;
}
