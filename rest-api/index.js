const express = require('express');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
app.use(express.json());

// Membuat GET (semua), GET (by id), POST, dan PUT untuk satu resource
function resource(path, model, fields, include) {
  // Ambil hanya field yang diizinkan dari body
  const pick = (body = {}) =>
    Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

  // Teruskan error async ke error handler
  const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

  app.get(path, handle(async (req, res) => {
    res.json(await model.findMany({ include }));
  }));

  app.get(`${path}/:id`, handle(async (req, res) => {
    const item = await model.findUnique({ where: { id: Number(req.params.id) }, include });
    if (!item) return res.status(404).json({ message: 'Data tidak ditemukan' });
    res.json(item);
  }));

  app.post(path, handle(async (req, res) => {
    const data = pick(req.body);
    if (fields.some((f) => data[f] === undefined || data[f] === '')) {
      return res.status(400).json({ message: `Field wajib: ${fields.join(', ')}` });
    }
    res.status(201).json(await model.create({ data }));
  }));

  app.put(`${path}/:id`, handle(async (req, res) => {
    res.json(await model.update({ where: { id: Number(req.params.id) }, data: pick(req.body) }));
  }));
}

resource('/authors', prisma.author, ['name'], { books: true });
resource('/books', prisma.book, ['title', 'year', 'authorId'], { author: true });
resource('/members', prisma.member, ['name', 'email']);

app.get('/', (req, res) => {
  res.send(`
    <h2>REST API Perpustakaan</h2>
    <ul>
      <li><a href="/authors">/authors</a></li>
      <li><a href="/books">/books</a></li>
      <li><a href="/members">/members</a></li>
    </ul>
  `);
});

app.use((err, req, res, next) => {
  if (err.code === 'P2025') return res.status(404).json({ message: 'Data tidak ditemukan' });
  if (err.code === 'P2002') return res.status(409).json({ message: 'Data sudah ada (duplikat)' });
  if (err.code === 'P2003') return res.status(400).json({ message: 'authorId tidak ditemukan' });
  if (err.name === 'PrismaClientValidationError' || err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Input tidak valid' });
  }
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan server' });
});

app.listen(3000, () => console.log('http://localhost:3000'));
