// src/models/Transacao.ts

export interface Transacao {
  uuid: string;
  valor: number;
  data: string;
  tipo: "E" | "S";
  descricao: string;
  categoriaUuid: string;
  categoriaNome: string;
  categoriaIcone: string;
  categoriaPaiUuid: string;
  categoriaPaiNome: string;
  categoriaPaiIcone: string;
}

export interface TransacaoRequest {
  categoriaUuid: string;
  valor: number;
  data: string;
  tipo: "E" | "S";
  descricao: string;
}
