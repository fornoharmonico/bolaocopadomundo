export interface Aposta {
  id?: number;
  nome: string;
  sobrenome: string;
  apelido?: string;
  telefone: string;
  gols_brasil: number;
  gols_marrocos: number;
  criado_em?: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}
