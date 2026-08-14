import bcrypt from 'bcrypt';

const saltRounds = 10;

export const passwordService = {
  hash: async (password: string) => bcrypt.hash(password, saltRounds),
  verify: async (password: string, passwordHash: string) => bcrypt.compare(password, passwordHash)
};
