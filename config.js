import dotenv from 'dotenv';
dotenv.config();

export const {
    PORT = 3000,
    SALT_ROUNDS = 10,
    JWT_SECRET = process.env.JWT_SECRET,
    NODE_ENV = 'development'
} = process.env;

// Validar que JWT_SECRET exista en producción
if (NODE_ENV === 'production' && !JWT_SECRET) {
    throw new Error('JWT_SECRET debe estar definido en producción');
}