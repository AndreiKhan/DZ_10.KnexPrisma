export async function up(knex) {
  await knex.schema.createTable('users', table => {
    table.increments('id').primary()
    table.string('email', 255).notNullable().unique()
    table.string('name', 100).notNullable()
    table.string('role', 20).notNullable().defaultTo('user')
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now())
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now())
  })

  await knex.schema.createTable('posts', table => {
    table.increments('id').primary()
    table.integer('user_id')
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE')
    table.string('title', 300).notNullable()
    table.text('body')
    table.string('status', 20).notNullable().defaultTo('draft')
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now())
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now())
  })

  await knex.schema.createTable('comments', table => {
    table.increments('id').primary()
    table.integer('post_id')
      .notNullable()
      .references('id')
      .inTable('posts')
      .onDelete('CASCADE')
    table.integer('author_id')
      .references('id')
      .inTable('users')
      .onDelete('SET NULL')
    table.text('body').notNullable()
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now())
  })

  await knex.schema.createTable('tags', table => {
    table.increments('id').primary()
    table.string('name', 50).notNullable().unique()
  })

  await knex.schema.createTable('post_tags', table => {
    table.integer('post_id')
      .notNullable()
      .references('id')
      .inTable('posts')
      .onDelete('CASCADE')
    table.integer('tag_id')
      .notNullable()
      .references('id')
      .inTable('tags')
      .onDelete('CASCADE')
    table.primary(['post_id', 'tag_id'])
  })

  await knex.raw(`
    CREATE OR REPLACE FUNCTION update_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = now();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `)

  await knex.raw(`
    CREATE TRIGGER users_set_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  `)

  await knex.raw(`
    CREATE TRIGGER posts_set_updated_at
    BEFORE UPDATE ON posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  `)
}

export async function down(knex) {
  await knex.raw('DROP TRIGGER IF EXISTS posts_set_updated_at ON posts')
  await knex.raw('DROP TRIGGER IF EXISTS users_set_updated_at ON users')
  await knex.raw('DROP FUNCTION IF EXISTS update_updated_at()')

  await knex.schema.dropTableIfExists('post_tags')
  await knex.schema.dropTableIfExists('comments')
  await knex.schema.dropTableIfExists('tags')
  await knex.schema.dropTableIfExists('posts')
  await knex.schema.dropTableIfExists('users')
}
