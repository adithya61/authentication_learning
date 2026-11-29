import bcrypt from "bcrypt";

export const hashPassword = async (password: string) => {
    // cost factor is the number of iteration the algo runs the blowfish algo
    // cost factor 12 takes the right amount of time not too less for the password hash to be broken easily
    // nor too high so that it becomes computationally taxing and takes the right amount of time for a login
    // ensuring the sweet spot of a secure hash and a fast enough login time.
  const COST_FACTOR = 12;

  const hashedPassword = await bcrypt.hash(password, COST_FACTOR);

  return hashedPassword;
};

export const checkPassword = async (passwordHash: string, password: string) => {
  return await bcrypt.compare(password, passwordHash);
};
