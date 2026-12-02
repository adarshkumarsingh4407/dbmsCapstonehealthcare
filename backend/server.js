require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/doctor', require('./routes/doctor'));
app.use('/api/patient', require('./routes/patient'));

// Frontend isi server se khulta hai
app.use(express.static(path.join(__dirname, '..', 'frontend')));

const port = process.env.PORT || 5000;
app.listen(port, () => console.log('Server chal gaya: http://localhost:' + port));
