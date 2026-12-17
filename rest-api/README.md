# REST API Perpustakaan (Express + Prisma + SQLite)

## Cara menjalankan
    npm install
    npx prisma migrate dev --name init
    npm run dev

## Endpoint
| Resource | GET | GET by id | POST | PUT |
|---|---|---|---|---|
| Authors | /authors | /authors/:id | /authors | /authors/:id |
| Books | /books | /books/:id | /books | /books/:id |
| Members | /members | /members/:id | /members | /members/:id |

## Contoh body (JSON), buat author dulu sebelum book
    POST /authors   {"name": "Andrea Hirata"}
    POST /books     {"title": "Laskar Pelangi", "year": 2005, "authorId": 1}
    POST /members   {"name": "Budi", "email": "budi@mail.com"}
    PUT  /books/1   {"title": "Sang Pemimpi", "year": 2006}
