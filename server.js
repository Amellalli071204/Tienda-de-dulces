// backend-ventas/server.js

// --- 1. IMPORTACIONES ---
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
// --- CAMBIO IMPORTANTE DE MERCADOPAGO (V2) ---
const { MercadoPagoConfig, Preference } = require('mercadopago');

// --- 2. CONFIGURACIÓN INICIAL ---
const app = express();
app.use(cors());
app.use(express.json());

// --- 3. CONFIGURACIÓN DE MERCADOPAGO (V2) ---
// Se crea un "cliente" con tu Access Token
const mpClient = new MercadoPagoConfig({
  accessToken: 'APP_USR-352910452777665-102120-d5398d7b51177dfe3e20273ce730e492-2939896746'
});
// Se crea una instancia de "Preferencia" que usaremos luego
const mpPreference = new Preference(mpClient);


// --- 4. CONEXIÓN A LA BASE DE DATOS MYSQL ---
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'tienda_dulces'
});

db.connect(err => {
  if (err) {
    console.error('❌ Error al conectar a la base de datos:', err);
    return;
  }
  console.log('✅ Conectado exitosamente a la base de datos MySQL.');
});

// --- 5. RUTAS DE LA API (LOS "ENDPOINTS") ---

// --- Endpoint para REGISTRAR un nuevo cliente ---
app.post('/api/register', async (req, res) => {
  const { nombre, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 8);
  const query = 'INSERT INTO clientes (nombre, email, password) VALUES (?, ?, ?)';
  
  db.query(query, [nombre, email, hashedPassword], (err, result) => {
    if (err) {
      console.error('Error en el registro:', err);
      return res.status(500).send({ message: 'Error al registrar el usuario.' });
    }
    res.status(201).send({ message: 'Usuario registrado con éxito.' });
  });
});

// --- Endpoint para INICIAR SESIÓN ---
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  console.log(`\n--- Intento de login para: ${email} ---`); 
  
  const query = 'SELECT * FROM clientes WHERE email = ?';
  db.query(query, [email], async (err, results) => {
    if (err) {
      console.error('Error en la consulta SQL:', err);
      return res.status(500).send({ message: 'Error en el servidor.' });
    }
    if (results.length === 0) {
      console.log('Resultado: Email no encontrado en la base de datos.');
      return res.status(401).send({ message: 'Credenciales incorrectas.' });
    }
    const cliente = results[0];
    console.log('Resultado: Usuario encontrado:', cliente.nombre);
    
    console.log('Comparando contraseñas...');
    const passwordIsValid = await bcrypt.compare(password, cliente.password);
    if (!passwordIsValid) {
      console.log('Resultado: La contraseña NO coincide.');
      return res.status(401).send({ message: 'Credenciales incorrectas.' });
    }
    console.log('✅ Resultado: ¡Login exitoso!');
    res.status(200).send({ message: 'Login exitoso.' });
  });
});

// --- Endpoint para OBTENER TODOS LOS PRODUCTOS ---
app.get('/api/productos', (req, res) => {
  const query = 'SELECT * FROM productos';
  
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error al consultar los productos:', err);
      return res.status(500).send({ message: 'Error en el servidor.' });
    }
    console.log('✅ Productos enviados al frontend.');
    res.status(200).json(results);
  });
});

// --- Endpoint para CREAR LA PREFERENCIA DE PAGO (V2) ---
app.post('/api/create-payment-preference', async (req, res) => {
  const { cartItems } = req.body;
  console.log('\nRecibido carrito para pago:', cartItems);

  const items = cartItems.map(item => ({
    title: item.nombre,
    unit_price: parseFloat(item.precio),
    quantity: item.quantity,
    currency_id: 'MXN'
  }));

  const back_urls = {
    success: 'http://localhost:3000/catalogo',
    failure: 'http://localhost:3000/cart',
    pending: 'http://localhost:3000/cart'
  };

  try {
    /*// --- CAMBIO AQUÍ (V2) ---
    // Se crea el cuerpo (body) de la preferencia
    const preferenceBody = {
      items: items,
      back_urls: back_urls,
      auto_return: 'approved'
    };*/
    // --- CAMBIO AQUÍ (V2) ---
    // Se crea el cuerpo (body) de la preferencia
    const preferenceBody = {
      items: items,
      back_urls: back_urls
      // auto_return: 'approved' // <-- LO DESACTIVAMOS PARA PRUEBAS
    };

    // Se usa la instancia de 'Preference' para crearla
    const response = await mpPreference.create({ body: preferenceBody });
    
    console.log('Preferencia de pago creada:', response.id);
    // La URL de pago ahora está en 'response.init_point'
    res.json({ id: response.id, init_point: response.init_point });

  } catch (error) {
    console.error('Error al crear preferencia de pago:', error);
    res.status(500).send({ message: 'Error en el servidor al crear pago.' });
  }
});

// --- 6. INICIAR EL SERVIDOR ---
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
});