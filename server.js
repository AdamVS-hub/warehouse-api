const http = require('http');
const express = require('express');

const productsRouter = require('./routes/products');
const suppliersRouter = require('./routes/suppliers');

const app = express();
const server = http.createServer(app);

app.use(express.json());
app.use('/api/products', productsRouter);
app.use('/api/suppliers', suppliersRouter);
app.get('/', (req, res) => {
  res.json({ message: 'Warehouse API is running' });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
