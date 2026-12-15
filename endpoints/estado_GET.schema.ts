export type OutputType =
  | { vazio: true }
  | { vazio: false; dados: unknown; versao: number };