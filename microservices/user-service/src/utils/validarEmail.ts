import emailValidator from "email-validator";

export function validarEmail(email: string): boolean {
  return emailValidator.validate(email);
}



