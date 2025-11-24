import express from 'express';
import { PORT, JWT_SECRET, NODE_ENV } from './config.js';
import { UserRepository } from './user-repository.js';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import { JWT_SECRET } from './config.js';
import morgan from 'morgan';

const app = express();

app.set('view engine', 'ejs');
app.use(morgan('combined')); // Logs de todas las peticiones

// middleware para parsear JSON y formularios HTML
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true })); // Para formularios HTML

app.get('/', (req, res) => {
    res.render('index', { title: 'Bienvenido al sistema de autenticación con Node.js, Express y JWT.', message: 'Bienvenido a la aplicación de autenticación' });
});

// Mostrar formulario de login (GET)
app.get('/login', (req, res) => {
    const successMessage = req.query.success;
    res.render('login', {
        title: 'Iniciar Sesión',
        success: successMessage
    });
});

// Procesar login (POST)
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    try {
        const user = UserRepository.login({ username, password });
        const accesToken = jwt.sign(
            { id: user._id, username: user.username },
            JWT_SECRET, // Cambia esto por una clave secreta segura
            { expiresIn: '1h' }
        );

        const refreshToken = jwt.sign(
            { id: user._id, username: user.username },
            JWT_SECRET,
            { expiresIn: '7d' }
        );
        // Login exitoso - redirigir a página protegida
        res
            .cookie('token', accesToken, { httpOnly: true, secure: false, sameSite: 'Strict' })
            .cookie('refreshToken', refreshToken, { httpOnly: true, secure: false, sameSite: 'Strict' })
            .redirect('/protected');
    } catch (error) {
        // Renderizar login con error
        res.render('login', { error: error.message });
    }
});

function verifyToken(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).send('Acceso denegado. No se proporcionó token.');
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(400).send('Token inválido.');
    }
}

// Página protegida (GET)
app.get('/protected', verifyToken, (req, res) => {
    // Aquí deberías verificar si el usuario está autenticado
    // Por ahora simularemos un usuario para probar
    const user = {
        id: '12345',
        username: 'usuario_demo',
        email: 'demo@email.com'
    };

    res.render('protected', { user: user });
});

// Mostrar formulario de registro (GET)
app.get('/register', (req, res) => {
    res.render('register');
});

// Procesar registro (POST)
app.post('/register', async (req, res) => {
    const { username, email, password, confirmPassword } = req.body;

    // Validar que las contraseñas coincidan
    if (password !== confirmPassword) {
        return res.render('register', {
            error: 'Las contraseñas no coinciden',
            username,
            email
        });
    }

    try {
        const user = await UserRepository.create({ username, email, password });
        // Redirigir a login con mensaje de éxito en query parameter
        res.redirect(`/login?success=Usuario registrado exitosamente: ${encodeURIComponent(user.username)}`);
    } catch (error) {
        res.render('register', {
            error: error.message,
            username,
            email
        });
    }
});

// Logout (POST)
app.post('/logout', (req, res) => {
    res.clearCookie('token');
    // Aquí limpiarías la sesión/cookies
    res.redirect('/login');
});

// Ruta GET para logout (para el enlace en protected.ejs)
app.get('/logout', (req, res) => {
    // Aquí limpiarías la sesión/cookies
    res.clearCookie('token');
    res.redirect('/login');
});

app.post('/token', (req, res) => {
    res.send('esto es un token');
});

// Manejo de errores 404
app.use((req, res) => {
    res.status(404).render('404', { 
        message: 'Página no encontrada' 
    });
});

// Manejo de errores generales
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', { 
        message: NODE_ENV === 'production' 
            ? 'Error del servidor' 
            : err.message 
    });
});

app.listen(PORT, () => {
    console.log(`Example app listening at http://localhost:${PORT}`);
});