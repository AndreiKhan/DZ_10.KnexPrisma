import { db } from '../db.js'
import { createKnexPostRepository } from '../repositories/knex/post.repository.knex.js'
import { createPrismaPostRepository } from '../repositories/prisma/post.repository.prisma.js'
import { prisma } from '../prisma.js'

const ITER = 100
const knexRepo = createKnexPostRepository()
const prismaRepo = createPrismaPostRepository()

async function bench(label, fn) {
  await fn()
  const t0 = performance.now()
  for (let i = 0; i < ITER; i++) await fn()
  const ms = performance.now() - t0
  console.log(`${label}: ${ITER} запросов за ${ms.toFixed(1)}`)
}

async function main() {
  console.log(`--- запросы ${ITER}: Knex vs Prisma ---`)
  await bench('Knex  ', () => knexRepo.findAll({ page: 1, limit: 20 }))
  await bench('Prisma', () => prismaRepo.findAll({ page: 1, limit: 20 }))
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.destroy()
    await prisma.$disconnect()
  })
