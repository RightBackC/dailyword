"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const typeorm_1 = require("typeorm");
const dictionary_category_entity_1 = require("./modules/dictionary/dictionary-category.entity");
const mockCategories = [
    { id: 'cat_primary', name: '小学词汇', listCount: 173, items: [{ id: 'dict_pri_pep', name: '人教版小学词汇', totalWords: 856 }, { id: 'dict_pri_waiyan', name: '外研版小学词汇', totalWords: 720 }] },
    { id: 'cat_junior', name: '初中词汇', listCount: 98, items: [{ id: 'dict_junior_gaopin', name: '中考高频词汇', totalWords: 381 }, { id: 'dict_junior_hexin', name: '中考核心词汇', totalWords: 1638 }] },
    { id: 'cat_senior', name: '高中词汇', listCount: 52, items: [{ id: 'dict_senior', name: '高考核心词汇', totalWords: 20 }, { id: 'dict_senior_hexin', name: '高考核心大纲词', totalWords: 3500 }] },
    { id: 'cat_cet4', name: '四级词汇', listCount: 8, items: [{ id: 'dict_cet4', name: '四级核心词汇', totalWords: 2500 }] },
    { id: 'cat_cet6', name: '六级词汇', listCount: 7, items: [{ id: 'dict_cet6', name: '六级核心词汇', totalWords: 2500 }] },
    { id: 'cat_tem4', name: '专四词汇', listCount: 7, items: [{ id: 'dict_tem4', name: '专四核心词汇', totalWords: 5500 }] },
    { id: 'cat_tem8', name: '专八词汇', listCount: 7, items: [{ id: 'dict_tem8', name: '专八核心词汇', totalWords: 8000 }] },
    { id: 'cat_kaoyan', name: '考研词汇', listCount: 81, items: [{ id: 'dict_kaoyan', name: '考研英语大纲词汇', totalWords: 5500 }] },
    { id: 'cat_kaobo', name: '考博词汇', listCount: 1, items: [{ id: 'dict_kaobo', name: '考博英语词汇', totalWords: 8000 }] },
    { id: 'cat_zhuan', name: '专升本词汇', listCount: 2, items: [{ id: 'dict_zhuan_core', name: '专升本核心词汇', totalWords: 3200 }, { id: 'dict_zhuan_gaopin', name: '专升本高频词汇', totalWords: 1500 }] },
    { id: 'cat_adult', name: '成人本科词汇', listCount: 3, items: [{ id: 'dict_adult_1', name: '成人高考基础词', totalWords: 2000 }, { id: 'dict_adult_2', name: '成人高考进阶词', totalWords: 1800 }, { id: 'dict_adult_3', name: '学位英语词汇', totalWords: 2200 }] },
    { id: 'cat_textbook', name: '大学教材词汇', listCount: 4, items: [{ id: 'dict_tb_new', name: '新视野大学英语', totalWords: 2800 }, { id: 'dict_tb_experience', name: '全新版大学英语', totalWords: 2600 }, { id: 'dict_tb_integrated', name: '综合教程词汇', totalWords: 2400 }, { id: 'dict_tb_ext', name: '拓展阅读词汇', totalWords: 1200 }] },
    { id: 'cat_abroad', name: '留学词汇【雅思托福等】', listCount: 27, items: [{ id: 'dict_ielts', name: '雅思核心词汇', totalWords: 33 }, { id: 'dict_ielts_gaopin', name: '雅思高频词汇', totalWords: 24 }, { id: 'dict_toefl_basic', name: '托福核心词汇', totalWords: 3000 }] },
    { id: 'cat_other', name: '其他词汇', listCount: 26, items: [{ id: 'dict_other_1', name: '职场英语', totalWords: 1200 }, { id: 'dict_other_2', name: '旅游英语', totalWords: 800 }] },
];
async function seed() {
    const connection = await (0, typeorm_1.createConnection)({
        type: 'mysql',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 3306,
        username: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'dailyword',
        entities: [dictionary_category_entity_1.DictionaryCategory],
        synchronize: false,
        logging: true,
    });
    const repo = connection.getRepository(dictionary_category_entity_1.DictionaryCategory);
    const existing = await repo.count();
    if (existing > 0) {
        console.log(`dictionary_categories 表已有 ${existing} 条记录，跳过写入。`);
    }
    else {
        await repo.insert(mockCategories);
        console.log(`成功写入 ${mockCategories.length} 条分类到数据库。`);
    }
    await connection.close();
}
seed().catch(console.error);
//# sourceMappingURL=seed-categories.js.map