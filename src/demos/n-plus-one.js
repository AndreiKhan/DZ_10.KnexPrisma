import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({ log: [{ emit: 'event', level: 'query' }] })

let queryCount = 0
prisma.$on('query', () => {
  queryCount++
})

async function bad() {
  queryCount = 0
  const t0 = performance.now()

  const posts = await prisma.post.findMany()
  for (const post of posts) {
    const user = await prisma.user.findUnique({ where: { id: post.userId } })
    void `${post.title} - ${user.name}`
  }

  const ms = (performance.now() - t0).toFixed(1)
  console.log(`N+1: ${posts.length} постов - ${queryCount} запросов, ${ms}`)
}

async function good() {
  queryCount = 0
  const t0 = performance.now()

  const posts = await prisma.post.findMany({
    include: { user: { select: { name: true } } },
  })
  for (const post of posts) {
    void `${post.title} - ${post.user.name}`
  }

  const ms = (performance.now() - t0).toFixed(1)
  console.log(`include: ${posts.length} постов - ${queryCount} запросов, ${ms}`)
}

async function main() {
  console.log('--- N+1 vs include ---')
  await bad()
  await good()
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
