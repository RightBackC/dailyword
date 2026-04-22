import 'dotenv/config';
import { createConnection } from 'typeorm';
import { Dictionary } from './modules/dictionary/dictionary.entity';

const mockDictionaries: Partial<Dictionary>[] = [
  // 小学词汇
  { code: 'dict_pri_pep', categoryId: 'cat_primary', name: '人教版小学词汇', totalWords: 856 },
  { code: 'dict_pri_waiyan', categoryId: 'cat_primary', name: '外研版小学词汇', totalWords: 720 },
  // 初中词汇
  { code: 'dict_junior_gaopin', categoryId: 'cat_junior', name: '中考高频词汇', totalWords: 381 },
  { code: 'dict_junior_hexin', categoryId: 'cat_junior', name: '中考核心词汇', totalWords: 1638 },
  // 高中词汇
  { code: 'dict_senior', categoryId: 'cat_senior', name: '高考核心词汇', totalWords: 20 },
  { code: 'dict_senior_hexin', categoryId: 'cat_senior', name: '高考核心大纲词', totalWords: 3500 },
  // 四级词汇
  { code: 'dict_cet4', categoryId: 'cat_cet4', name: '四级核心词汇', totalWords: 2500 },
  // 六级词汇
  { code: 'dict_cet6', categoryId: 'cat_cet6', name: '六级核心词汇', totalWords: 2500 },
  // 专四词汇
  { code: 'dict_tem4', categoryId: 'cat_tem4', name: '专四核心词汇', totalWords: 5500 },
  // 专八词汇
  { code: 'dict_tem8', categoryId: 'cat_tem8', name: '专八核心词汇', totalWords: 8000 },
  // 考研词汇
  { code: 'dict_kaoyan', categoryId: 'cat_kaoyan', name: '考研英语大纲词汇', totalWords: 5500 },
  // 考博词汇
  { code: 'dict_kaobo', categoryId: 'cat_kaobo', name: '考博英语词汇', totalWords: 8000 },
  // 专升本词汇
  { code: 'dict_zhuan_core', categoryId: 'cat_zhuan', name: '专升本核心词汇', totalWords: 3200 },
  { code: 'dict_zhuan_gaopin', categoryId: 'cat_zhuan', name: '专升本高频词汇', totalWords: 1500 },
  // 成人本科词汇
  { code: 'dict_adult_1', categoryId: 'cat_adult', name: '成人高考基础词', totalWords: 2000 },
  { code: 'dict_adult_2', categoryId: 'cat_adult', name: '成人高考进阶词', totalWords: 1800 },
  { code: 'dict_adult_3', categoryId: 'cat_adult', name: '学位英语词汇', totalWords: 2200 },
  // 大学教材词汇
  { code: 'dict_tb_new', categoryId: 'cat_textbook', name: '新视野大学英语', totalWords: 2800 },
  { code: 'dict_tb_experience', categoryId: 'cat_textbook', name: '全新版大学英语', totalWords: 2600 },
  { code: 'dict_tb_integrated', categoryId: 'cat_textbook', name: '综合教程词汇', totalWords: 2400 },
  { code: 'dict_tb_ext', categoryId: 'cat_textbook', name: '拓展阅读词汇', totalWords: 1200 },
  // 留学词汇
  { code: 'dict_ielts', categoryId: 'cat_abroad', name: '雅思核心词汇', totalWords: 33 },
  { code: 'dict_ielts_gaopin', categoryId: 'cat_abroad', name: '雅思高频词汇', totalWords: 24 },
  { code: 'dict_toefl_basic', categoryId: 'cat_abroad', name: '托福核心词汇', totalWords: 3000 },
  // 其他词汇
  { code: 'dict_other_1', categoryId: 'cat_other', name: '职场英语', totalWords: 1200 },
  { code: 'dict_other_2', categoryId: 'cat_other', name: '旅游英语', totalWords: 800 },
];

async function seed() {
  const connection = await createConnection({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'dailyword',
    entities: [Dictionary],
    synchronize: false,
    logging: true,
  });

  const repo = connection.getRepository(Dictionary);

  const existing = await repo.count();
  if (existing > 0) {
    console.log(`dictionaries 表已有 ${existing} 条记录，跳过写入。`);
  } else {
    await repo.insert(mockDictionaries);
    console.log(`成功写入 ${mockDictionaries.length} 条词典到数据库。`);
  }

  await connection.close();
}

seed().catch(console.error);
