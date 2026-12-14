// Vitrine: sem banco de dados. Só o formato que os arquivos copiados do Solidum NF chamam; tudo falha de propósito.
type Resposta = { data: { signedUrl: string } | null; error: Error | null };
const semBanco = (..._args: unknown[]): Promise<Resposta> => {
  void _args;
  return Promise.resolve({ data: null, error: new Error('Vitrine sem banco de dados') });
};
export const supabase = { storage: { from: (..._args: unknown[]) => { void _args; return { createSignedUrl: semBanco }; } } };
