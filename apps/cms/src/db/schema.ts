import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core'

export const experienceTypeEnum = pgEnum('experience_type', [
  'work',
  'education',
])

export const projects = pgTable(
  'projects',
  {
    id: serial().primaryKey(),
    title: text().notNull(),
    description: text().notNull(),
    thumbnail: text().notNull(),
    thumbnailPublicId: text('thumbnail_public_id'),
    techStack: text('tech_stack').notNull(),
    demoUrl: text('demo_url'),
    repoUrl: text('repo_url'),
    featured: boolean().notNull().default(false),
    featuredOrder: integer('featured_order'),
    status: boolean().notNull().default(true),
    createdAt: timestamp('created_at', {
      precision: 3,
      withTimezone: false,
    })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', {
      precision: 3,
      withTimezone: false,
    })
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index('projects_featured_idx').on(table.featured),
    index('projects_created_at_idx').on(table.createdAt),
  ],
)

export const experiences = pgTable(
  'experiences',
  {
    id: serial().primaryKey(),
    company: text().notNull(),
    logo: text(),
    logoPublicId: text('logo_public_id'),
    role: text().notNull(),
    startDate: timestamp('start_date', {
      precision: 3,
      withTimezone: false,
    }).notNull(),
    endDate: timestamp('end_date', {
      precision: 3,
      withTimezone: false,
    }),
    description: text().notNull(),
    type: experienceTypeEnum().notNull(),
  },
  (table) => [
    index('experiences_start_date_idx').on(table.startDate),
    index('experiences_type_idx').on(table.type),
  ],
)
