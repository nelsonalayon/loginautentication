export const {
    PORT = process.env.PORT || 3000,
    SALT_ROUNDS = 10,
    JWT_SECRET = 'your_jwt_secret_key',
} = process.env;    