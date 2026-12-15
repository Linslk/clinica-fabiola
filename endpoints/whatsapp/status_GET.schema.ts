// floot:external — consulta de conexão do WhatsApp (somente a administradora, header x-clinica-token).
export type OutputType = {
  conectado: boolean;
  numero?: string;
  nomeVerificado?: string;
  qualidade?: string;
  erro?: string;
};
