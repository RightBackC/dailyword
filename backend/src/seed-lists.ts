import 'dotenv/config';
import { createConnection } from 'typeorm';
import { WordList } from './modules/word/list.entity';

const mockLists: Partial<WordList>[] = [
  { id: 'List1', name: 'List1' },
  { id: 'List2', name: 'List2' },
  { id: 'List3', name: 'List3' },
];

async function seed() {
  const connection = await createConnection({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'dailyword',
    entities: [WordList],
    synchronize: false,
    logging: true,
  });

  const repo = connection.getRepository(WordList);

  const existing = await repo.count();
  if (existing > 0) {
    console.log(`lists 表已有 ${existing} 条记录，跳过写入。`);
  } else {
    await repo.insert(mockLists);
    console.log(`成功写入 ${mockLists.length} 条列表到数据库。`);
  }

  await connection.close();
}

seed().catch(console.error);