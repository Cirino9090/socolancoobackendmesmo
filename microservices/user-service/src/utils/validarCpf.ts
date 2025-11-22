import { cpf as cpfValidator } from "cpf-cnpj-validator";

export function validarCPF(cpf: string): boolean {
  return cpfValidator.isValid(cpf);
}