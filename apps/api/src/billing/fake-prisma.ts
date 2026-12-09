/**
 * A tiny in-memory stand-in for the Prisma calls the Paddle mirror uses, so the
 * tests can check real behaviour (duplicates, out-of-order events) rather than
 * just "was this method called".
 */
type Row = Record<string, any>;

function matches(row: Row, where: Row = {}): boolean {
  return Object.entries(where).every(([key, cond]) => {
    if (key === 'OR') return (cond as Row[]).some((c) => matches(row, c));
    const value = row[key];
    if (cond && typeof cond === 'object' && !(cond instanceof Date)) {
      if ('in' in cond) return cond.in.includes(value);
      if ('lte' in cond) return value != null && value <= cond.lte;
      if ('not' in cond) return value !== cond.not;
    }
    if (cond === null) return value == null;
    return value === cond;
  });
}

function table(key: string, withDefaults: (r: Row) => Row = (r) => r) {
  const rows: Row[] = [];
  const api = {
    rows,
    findUnique: async ({ where }: Row) =>
      rows.find((r) => matches(r, where)) ?? null,
    findFirst: async ({ where }: Row) =>
      rows.find((r) => matches(r, where)) ?? null,
    findMany: async ({ where }: Row = {}) => rows.filter((r) => matches(r, where)),
    create: async ({ data }: Row) => {
      if (rows.some((r) => key && r[key] === data[key])) {
        throw Object.assign(new Error('unique'), { code: 'P2002' });
      }
      const row = withDefaults({ ...data });
      rows.push(row);
      return row;
    },
    updateMany: async ({ where, data }: Row) => {
      const hit = rows.filter((r) => matches(r, where));
      hit.forEach((r) => Object.assign(r, data));
      return { count: hit.length };
    },
    update: async ({ where, data }: Row) => {
      const row = rows.find((r) => matches(r, where));
      if (!row) throw new Error('not found');
      return Object.assign(row, data);
    },
    upsert: async ({ where, create, update }: Row) => {
      const row = rows.find((r) => matches(r, where));
      if (row) return Object.assign(row, update);
      const made = withDefaults({ ...create });
      rows.push(made);
      return made;
    },
  };
  return api;
}

export function fakePrisma() {
  const prisma = {
    user: table('id', (r) => ({ packagePlan: 'FREE', ...r })),
    paddleCustomer: table('customerId', (r) => ({
      userId: null,
      paddleUpdatedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...r,
    })),
    paddleSubscription: table('subscriptionId', (r) => ({
      createdAt: new Date(),
      updatedAt: new Date(),
      paddleUpdatedAt: null,
      ...r,
    })),
    subscription: table('userId'),
    $transaction: async (ops: Promise<unknown>[]) => Promise.all(ops),
  };
  return prisma;
}
