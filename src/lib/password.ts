export const PASSWORD_HINT = 'At least 8 characters, with a letter and a number'

/** What is wrong with a new password, by the same rule as the backend; null when it is fine. */
export const passwordProblem = (password: string, repeated: string) => {
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return `Choose a stronger password: ${PASSWORD_HINT.toLowerCase()}.`
  }
  return password === repeated ? null : 'The two passwords are not the same.'
}
