/**
 * 直接插入词典分类数据（修复编码问题）
 */
const mysql = require('mysql2/promise');

async function fixCategories() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Cmqmysql',
    database: 'dailyword'
  });

  const categories = [
    {
      id: 'cat_primary',
      name: '小学词汇',
      listCount: 173,
      items: JSON.stringify([
        { id: 'dict_pri_pep', name: '人教版小学词汇', totalWords: 856 },
        { id: 'dict_pri_waiyan', name: '外研版小学词汇', totalWords: 720 }
      ])
    },
    {
      id: 'cat_junior',
      name: '初中词汇',
      listCount: 98,
      items: JSON.stringify([
        { id: 'dict_junior_gaopin', name: '中考高频词汇', totalWords: 381 },
        { id: 'dict_junior_hexin', name: '中考核心词汇', totalWords: 1638 }
      ])
    },
    {
      id: 'cat_senior',
      name: '高中词汇',
      listCount: 52,
      items: JSON.stringify([
        { id: 'dict_senior', name: '高考核心词汇', totalWords: 20 },
        { id: 'dict_senior_hexin', name: '高考核心大纲词', totalWords: 3500 }
      ])
    },
    {
      id: 'cat_cet4',
      name: '四级词汇',
      listCount: 8,
      items: JSON.stringify([
        { id: 'dict_cet4', name: '四级核心词汇', totalWords: 2500 }
      ])
    },
    {
      id: 'cat_cet6',
      name: '六级词汇',
      listCount: 7,
      items: JSON.stringify([
        { id: 'dict_cet6', name: '六级核心词汇', totalWords: 2500 }
      ])
    },
    {
      id: 'cat_tem4',
      name: '专四词汇',
      listCount: 7,
      items: JSON.stringify([
        { id: 'dict_tem4', name: '专四核心词汇', totalWords: 5500 }
      ])
    },
    {
      id: 'cat_tem8',
      name: '专八词汇',
      listCount: 7,
      items: JSON.stringify([
        { id: 'dict_tem8', name: '专八核心词汇', totalWords: 8000 }
      ])
    },
    {
      id: 'cat_kaoyan',
      name: '考研词汇',
      listCount: 81,
      items: JSON.stringify([
        { id: 'dict_kaoyan', name: '考研英语大纲词汇', totalWords: 5500 }
      ])
    },
    {
      id: 'cat_kaobo',
      name: '考博词汇',
      listCount: 1,
      items: JSON.stringify([
        { id: 'dict_kaobo', name: '考博英语词汇', totalWords: 8000 }
      ])
    },
    {
      id: 'cat_zhuan',
      name: '专升本词汇',
      listCount: 2,
      items: JSON.stringify([
        { id: 'dict_zhuan_core', name: '专升本核心词汇', totalWords: 3200 },
        { id: 'dict_zhuan_gaopin', name: '专升本高频词汇', totalWords: 1500 }
      ])
    },
    {
      id: 'cat_adult',
      name: '成人本科词汇',
      listCount: 3,
      items: JSON.stringify([
        { id: 'dict_adult_1', name: '成人高考基础词', totalWords: 2000 },
        { id: 'dict_adult_2', name: '成人高考进阶词', totalWords: 1800 },
        { id: 'dict_adult_3', name: '学位英语词汇', totalWords: 2200 }
      ])
    },
    {
      id: 'cat_textbook',
      name: '大学教材词汇',
      listCount: 4,
      items: JSON.stringify([
        { id: 'dict_tb_new', name: '新视野大学英语', totalWords: 2800 },
        { id: 'dict_tb_experience', name: '全新版大学英语', totalWords: 2600 },
        { id: 'dict_tb_integrated', name: '综合教程词汇', totalWords: 2400 },
        { id: 'dict_tb_ext', name: '拓展阅读词汇', totalWords: 1200 }
      ])
    },
    {
      id: 'cat_abroad',
      name: '留学词汇',
      listCount: 27,
      items: JSON.stringify([
        { id: 'dict_ielts', name: '雅思核心词汇', totalWords: 33 },
        { id: 'dict_ielts_gaopin', name: '雅思高频词汇', totalWords: 24 },
        { id: 'dict_toefl_basic', name: '托福核心词汇', totalWords: 3000 }
      ])
    },
    {
      id: 'cat_other',
      name: '其他词汇',
      listCount: 26,
      items: JSON.stringify([
        { id: 'dict_other_1', name: '职场英语', totalWords: 1200 },
        { id: 'dict_other_2', name: '旅游英语', totalWords: 800 }
      ])
    }
  ];

  for (const cat of categories) {
    await connection.execute(
      `INSERT INTO dictionary_categories (id, name, listCount, items) 
       VALUES (?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE name = VALUES(name), listCount = VALUES(listCount), items = VALUES(items)`,
      [cat.id, cat.name, cat.listCount, cat.items]
    );
  }

  console.log('✅ 词典分类数据已修复！');
  
  // 验证
  const [rows] = await connection.execute('SELECT COUNT(*) as count FROM dictionary_categories');
  console.log(`📊 词典分类总数: ${rows[0].count}`);

  await connection.end();
}

fixCategories().catch(err => {
  console.error('❌ 失败:', err);
  process.exit(1);
});
