export const generateVerificationCode = (exp: number) => {
  const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
  const verificationCodeExpiresAt = new Date(Date.now() + exp);

  return {
    verificationCode,
    verificationCodeExpiresAt
  }
}