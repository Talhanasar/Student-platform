require('dotenv').config();
console.log('DB URL (in process):', process.env.DATABASE_URL);
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient({
  log: ['error', 'warn'],
});
(async () => {
  try {
    // Find what tables actually exist
    const tables = await p.$queryRaw`SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema') ORDER BY table_schema, table_name;`;
    console.log('TABLES:', JSON.stringify(tables, null, 2));
    const db = await p.$queryRaw`SELECT current_database() AS db, current_user AS usr`;
    console.log('CONNECTED:', db);
    const c1 = await p.university.count().catch(e => 'ERR: ' + e.message);
    const c2 = await p.prepCourse.count().catch(e => 'ERR: ' + e.message);
    const c3 = await p.module.count().catch(e => 'ERR: ' + e.message);
    const c4 = await p.updateFeed.count().catch(e => 'ERR: ' + e.message);
    console.log('COUNTS:', { university: c1, prepCourse: c2, module: c3, updateFeed: c4 });
  } catch (e) {
    console.error('FATAL:', e.message);
  } finally {
    await p.$disconnect();
  }
})();
