import DBLocal from "db-local";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { SALT_ROUNDS } from './config.js';
import validations from './validations.js';

const { Schema } = new DBLocal({ path: './database' });

const User = Schema('User', {
    _id: { type: String, primary: true },
    username: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true }
});

// Crear instancia del esquema para operaciones de base de datos
const UserModel = User;

export class UserRepository {
    static async create({ username, password, email }) {
        // validaciones y lógica de creación de usuario
        validations.register({ username, password, email });
        // asegurar que el nombre de usuario y el correo electrónico sean únicos
        const existingUser = UserModel.findOne({ username });
        const emailUser = UserModel.findOne({ email });
        if (existingUser) {
            throw new Error('El nombre de usuario  ya están en uso');
        }
        if (emailUser) {
            throw new Error('El correo electrónico ya está en uso');
        }
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        const id = randomUUID();
        const userData = { _id: id, username, password: hashedPassword, email };

        // Crear el usuario en la base de datos
        return UserModel.create(userData).save();

    }

    static async login({ username, password }) {
        // Validar campos requeridos
        if (!username || !password) {
            throw new Error('Todos los campos son obligatorios');
        }

        // Buscar usuario
        const user = await UserModel.findOne({ username });
        if (!user) {
            throw new Error('Credenciales inválidas');
        }

        // Verificar contraseña
        const passwordMatch = bcrypt.compareSync(password, user.password);
        if (!passwordMatch) {
            throw new Error('Credenciales inválidas');
        }

        // Retornar datos del usuario sin la contraseña
        const { password: _, ...userData } = user;
        return userData;
    }
    static logout(userId) { }
    static getById(userId) { }
    static update(userId, updateData) { }
    static delete(userId) { }
}

