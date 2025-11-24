export default class validations {
    static login({ username, password }) {
        if (!username || !password) {
            throw new Error('Todos los campos son obligatorios');
        }
    }

    static register({ username, password, email }) {
        if (!username || !password || !email) {
            throw new Error('Todos los campos son obligatorios');
        }
        if (password.length < 6) {
            throw new Error('La contraseña debe tener al menos 6 caracteres');
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            throw new Error('El correo electrónico no es válido');
        }
        if (typeof username !== 'string' || typeof password !== 'string' || typeof email !== 'string') {
            throw new Error('Los campos deben ser de tipo cadena');
        }
    }
}