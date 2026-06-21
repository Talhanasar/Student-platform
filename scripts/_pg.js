const { Client } = require('pg');
const url = process.env.DATABASE_URL;
const c = new Client({ connectionString: url, connectionTimeoutMillis: 8000 });
c.connect()
  .then(async () => {
    console.log('Connected!');

    // All schemas
    const s = await c.query("SELECT schema_name FROM information_schema.schemata ORDER BY schema_name");
    console.log('Schemas:', s.rows.map(r => r.schema_name));

    // All tables across all schemas
    const t = await c.query("SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema') ORDER BY table_schema, table_name");
    console.log('All tables:');
    t.rows.forEach(r => console.log(`  ${r.table_schema}.${r.table_name}`));

    // Migrations history
    const m = await c.query("SELECT migration_name, finished_at FROM _prisma_migrations ORDER BY started_at");
    console.log('Migrations:', m.rows);

    await c.end();
  })
  .catch((e) => {
    console.error('ERR:', e.code, e.message);
    process.exit(1);
  });
