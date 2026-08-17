import { pgTable, serial, text, integer, boolean, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name'),
  role: text('role').default('student'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const books = pgTable('books', {
  id: text('id').primaryKey(),
  isbn: text('isbn'),
  title: text('title').notNull(),
  author: text('author').notNull(),
  category: text('category'),
  shelfNumber: text('shelf_number'),
  status: text('status').default('AVAILABLE'),
  availableCopies: integer('available_copies').default(1),
  totalCopies: integer('total_copies').default(1),
  createdAt: timestamp('created_at').defaultNow(),
});

export const borrowings = pgTable('borrowings', {
  id: text('id').primaryKey(),
  bookId: text('book_id').notNull(),
  studentId: text('student_id').notNull(),
  issueDate: text('issue_date').notNull(),
  dueDate: text('due_date').notNull(),
  returnDate: text('return_date'),
  status: text('status').notNull().default('ISSUED'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const fines = pgTable('fines', {
  id: text('id').primaryKey(),
  studentId: text('student_id').notNull(),
  amount: integer('amount').notNull().default(0),
  reason: text('reason'),
  isPaid: boolean('is_paid').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});
