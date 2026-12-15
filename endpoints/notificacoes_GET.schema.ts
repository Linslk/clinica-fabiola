export type OutputType = {
  versao: number;
  ultimo: number;
  itens: { id: number; tipo: string; titulo: string; corpo: string; autor: string | null; em: string }[];
};