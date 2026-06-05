export async function seed(knex) {
  await knex('post_tags').del()
  await knex('comments').del()
  await knex('posts').del()
  await knex('tags').del()
  await knex('users').del()

  const users = await knex('users')
    .insert([
      { email: 'user1@example.com', name: 'User1', role: 'admin' },
      { email: 'user2@example.com', name: 'User2', role: 'user' },
      { email: 'user3@example.com', name: 'User3', role: 'user' },
      { email: 'user4@example.com', name: 'User4', role: 'user' },
      { email: 'user5@example.com', name: 'User5', role: 'user' },
    ])
    .returning('id', 'name')

  const postsSeeds = []
  users.forEach((user, idx) => {
    const post = idx + 1
    postsSeeds.push({
      user_id: user.id,
      title: `Post #${post}.1 - user ${user.name}`,
      body: `Some text for first post ${user.name}`,
      status: 'published',
    })
    postsSeeds.push({
      user_id: user.id,
      title: `Post #${post}.2 - user ${user.name}`,
      body: `Some text for second post ${user.name}`,
      // status: 'draft',
    })
  })
  const posts = await knex('posts').insert(postsSeeds).returning('id')

  const tags = await knex('tags')
    .insert([
      { name: 'tag1' },
      { name: 'tag2' },
      { name: 'tag3' },
      { name: 'tag4' },
      { name: 'tag5' },
    ])
    .returning('id')

  const comments = []
  posts.forEach((post, id) => {
    const author1 = users[id % users.length].id
    const author2 = users[(id + 1) % users.length].id
    comments.push({
      post_id: post.id,
      author_id: author1,
      body: `Comment #${id + 1}`
    })
    comments.push({
      post_id: post.id,
      author_id: author2,
      body: `Comment #${id + 1}`
    })
  })
  await knex('comments').insert(comments)

  const links = []
  posts.forEach((post, id) => {
    const tag1 = tags[id % tags.length].id
    const tag2 = tags[(id + 2) % tags.length].id
    links.push({
      post_id: post.id,
      tag_id: tag1
    })
    links.push({
      post_id: post.id,
      tag_id: tag2
    })
  })
  await knex('post_tags').insert(links)
}
