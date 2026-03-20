const express = require('express');
const app = express();
const PORT = 3000;
app.get('/', (req, res) => {
  res.send('Привет, мир! Это мой интернет-магазин');
});
app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});