export function validarSenha(value: string): boolean {
  const senhaFormato = /^(?=.*[A-Z])(?=.*\d).{6,}$/;
  return senhaFormato.test(value);
}