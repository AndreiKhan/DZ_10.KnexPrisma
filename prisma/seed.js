import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.postTag.deleteMany()
  await prisma.comment.deleteMany()
  await prisma.post.deleteMany()
  await prisma.tag.deleteMany()
  await prisma.user.deleteMany()

  const usersData = [
    { email: 'user1@example.com', name: 'User1', role: 'admin' },
    { email: 'user2@example.com', name: 'User2', role: 'user' },
    { email: 'user3@example.com', name: 'User3', role: 'user' },
    { email: 'user4@example.com', name: 'User4', role: 'user' },
    { email: 'user5@example.com', name: 'User5', role: 'user' },
  ]

  const users = []
  for (const u of usersData) {
    users.push(await prisma.user.create({ data: u }))
  }

  const tagsData = [
    'tag1',
    'tag2',
    'tag3',
    'tag4',
    'tag5'
  ]
  const tags = []
  for (const name of tagsData) {
    tags.push(await prisma.tag.create({ data: { name } }))
  }

  const posts = []
  for (let i = 0; i < users.length; i++) {
    const u = users[i]
    const n = i + 1
    const t1 = tags[i % tags.length].id
    const t2 = tags[(i + 2) % tags.length].id

    const p1 = await prisma.post.create({
      data: {
        userId: u.id,
        title: `Post #${n}.1 - user ${n}`,
        body: `Some text for first post ${n}`,
        status: 'published',
        tags: {
          create: [...new Set([t1, t2])].map((id) => ({ tag: { connect: { id } } })),
        },
      },
    })
    const p2 = await prisma.post.create({
      data: {
        userId: u.id,
        title: `Post #${n}.2 - user ${n}`,
        body: `Some text for second post ${n}`,
        tags: { create: [{ tag: { connect: { id: t1 } } }] },
        // status: 'draft',
      },
    })
    posts.push(p1, p2)
  }

  for (let i = 0; i < posts.length; i++) {
    const a1 = users[i % users.length].id
    const a2 = users[(i + 1) % users.length].id
    await prisma.comment.createMany({
      data: [
        { postId: posts[i].id, authorId: a1, body: `Comment #${i + 1}` },
        { postId: posts[i].id, authorId: a2, body: `Comment #${i + 1}` },
      ],
    })
  }

  console.log(
    `Seed: ${users.length} users, ${posts.length} posts, ${tags.length} tags`
  )
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
