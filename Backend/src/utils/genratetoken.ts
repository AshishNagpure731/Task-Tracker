import jwt, { SignOptions } from 'jsonwebtoken';

export const generateToken = (userId: string): string => {
  const options: SignOptions = {
    // Explicitly cast to any or the specific union type to satisfy the overload
    expiresIn: (process.env.JWT_EXPIRE || '7d') as any 
  };

  const token = jwt.sign(
    { userId }, 
    process.env.JWT_SECRET || 'fallback-secret', 
    options
  );

  return token;
};