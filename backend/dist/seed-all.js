"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const typeorm_1 = require("typeorm");
const dictionary_category_entity_1 = require("./modules/dictionary/dictionary-category.entity");
const dictionary_entity_1 = require("./modules/dictionary/dictionary.entity");
const word_entity_1 = require("./modules/word/word.entity");
const list_entity_1 = require("./modules/word/list.entity");
const user_entity_1 = require("./modules/user/user.entity");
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
const mockDictionaries = [
    { code: 'dict_pri_pep', categoryId: 'cat_primary', name: '人教版小学词汇', totalWords: 856 },
    { code: 'dict_pri_waiyan', categoryId: 'cat_primary', name: '外研版小学词汇', totalWords: 720 },
    { code: 'dict_junior_gaopin', categoryId: 'cat_junior', name: '中考高频词汇', totalWords: 381 },
    { code: 'dict_junior_hexin', categoryId: 'cat_junior', name: '中考核心词汇', totalWords: 1638 },
    { code: 'dict_senior', categoryId: 'cat_senior', name: '高考核心词汇', totalWords: 20 },
    { code: 'dict_senior_hexin', categoryId: 'cat_senior', name: '高考核心大纲词', totalWords: 3500 },
    { code: 'dict_cet4', categoryId: 'cat_cet4', name: '四级核心词汇', totalWords: 2500 },
    { code: 'dict_cet6', categoryId: 'cat_cet6', name: '六级核心词汇', totalWords: 2500 },
    { code: 'dict_tem4', categoryId: 'cat_tem4', name: '专四核心词汇', totalWords: 5500 },
    { code: 'dict_tem8', categoryId: 'cat_tem8', name: '专八核心词汇', totalWords: 8000 },
    { code: 'dict_kaoyan', categoryId: 'cat_kaoyan', name: '考研英语大纲词汇', totalWords: 5500 },
    { code: 'dict_kaobo', categoryId: 'cat_kaobo', name: '考博英语词汇', totalWords: 8000 },
    { code: 'dict_zhuan_core', categoryId: 'cat_zhuan', name: '专升本核心词汇', totalWords: 3200 },
    { code: 'dict_zhuan_gaopin', categoryId: 'cat_zhuan', name: '专升本高频词汇', totalWords: 1500 },
    { code: 'dict_adult_1', categoryId: 'cat_adult', name: '成人高考基础词', totalWords: 2000 },
    { code: 'dict_adult_2', categoryId: 'cat_adult', name: '成人高考进阶词', totalWords: 1800 },
    { code: 'dict_adult_3', categoryId: 'cat_adult', name: '学位英语词汇', totalWords: 2200 },
    { code: 'dict_tb_new', categoryId: 'cat_textbook', name: '新视野大学英语', totalWords: 2800 },
    { code: 'dict_tb_experience', categoryId: 'cat_textbook', name: '全新版大学英语', totalWords: 2600 },
    { code: 'dict_tb_integrated', categoryId: 'cat_textbook', name: '综合教程词汇', totalWords: 2400 },
    { code: 'dict_tb_ext', categoryId: 'cat_textbook', name: '拓展阅读词汇', totalWords: 1200 },
    { code: 'dict_ielts', categoryId: 'cat_abroad', name: '雅思核心词汇', totalWords: 33 },
    { code: 'dict_ielts_gaopin', categoryId: 'cat_abroad', name: '雅思高频词汇', totalWords: 24 },
    { code: 'dict_toefl_basic', categoryId: 'cat_abroad', name: '托福核心词汇', totalWords: 3000 },
    { code: 'dict_other_1', categoryId: 'cat_other', name: '职场英语', totalWords: 1200 },
    { code: 'dict_other_2', categoryId: 'cat_other', name: '旅游英语', totalWords: 800 },
];
const mockLists = [
    { id: 'List1', name: 'List1' },
    { id: 'List2', name: 'List2' },
    { id: 'List3', name: 'List3' },
];
const mockUsers = [
    {
        id: 1,
        username: 'demo',
        nickname: 'Demo User',
        userCode: 'DEMO001',
        registerDate: new Date().toISOString().split('T')[0],
        loginType: 'local',
        planName: '当前词库',
        coins: 0,
        wordLimit: 240,
        limitUsed: 0,
    },
];
const mockWords = [
    { word: 'analyze', phonetic: "[ˈænəlaɪz]", meaning: 'v. 分析，细察，分解', showLeft: false, showRight: true, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'moan', phonetic: "[moʊn]", meaning: 'n. 呻吟；抱怨', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'formal', phonetic: "['fɔːrml]", meaning: 'a. 正式的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'strategy', phonetic: "[ˈstrætədʒi]", meaning: 'n. 策略，战略', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'diligent', phonetic: "[ˈdɪlɪdʒənt]", meaning: 'a. 勤奋的，刻苦的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'comprehensive', phonetic: "[ˌkɑːmprɪˈhensɪv]", meaning: 'a. 全面的，综合的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'ambiguous', phonetic: "[æmˈbɪɡjuəs]", meaning: 'a. 模糊的，不明确的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'perseverance', phonetic: "[ˌpɜːrsəˈvɪrəns]", meaning: 'n. 毅力，坚持不懈', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'innovation', phonetic: "[ˌɪnəˈveɪʃn]", meaning: 'n. 创新，革新', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'resilient', phonetic: "[rɪˈzɪliənt]", meaning: 'a. 有弹性的，适应力强的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'meticulous', phonetic: "[məˈtɪkjələs]", meaning: 'a. 一丝不苟的，细致的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'profound', phonetic: "[prəˈfaʊnd]", meaning: 'a. 深刻的，深远的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'accommodate', phonetic: "[əˈkɑːmədeɪt]", meaning: 'v. 容纳；适应；提供住宿', showLeft: false, showRight: true, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'benevolent', phonetic: "[bəˈnevələnt]", meaning: 'a. 仁慈的，慈善的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'cogent', phonetic: "[ˈkoʊdʒənt]", meaning: 'a. 有说服力的，令人信服的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'dilemma', phonetic: "[dɪˈlemə]", meaning: 'n. 困境，进退两难', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'eloquent', phonetic: "[ˈeləkwənt]", meaning: 'a. 雄辩的，有口才的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'facilitate', phonetic: "[fəˈsɪlɪteɪt]", meaning: 'v. 促进，使容易', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'gregarious', phonetic: "[ɡrɪˈɡeriəs]", meaning: 'a. 群居的；爱交际的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'hypothetical', phonetic: "[ˌhaɪpəˈθetɪkl]", meaning: 'a. 假设的，假定的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'integrity', phonetic: "[ɪnˈteɡrəti]", meaning: 'n. 诚实，正直；完整', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'juxtapose', phonetic: "[ˈdʒʌkstəpoʊz]", meaning: 'v. 并列，并置', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'kinetic', phonetic: "[kɪˈnetɪk]", meaning: 'a. 运动的，动力学的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'lucid', phonetic: "[ˈluːsɪd]", meaning: 'a. 清晰的，明了的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'nostalgia', phonetic: "[nəˈstældʒə]", meaning: 'n. 怀旧，思乡', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'obsolete', phonetic: "[ˌɑːbsəˈliːt]", meaning: 'a. 过时的，废弃的', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'prolific', phonetic: "[prəˈlɪfɪk]", meaning: 'a. 多产的，丰富的', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'quintessential', phonetic: "[ˌkwɪntɪˈsenʃl]", meaning: 'a. 典型的，精髓的', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'scrutinize', phonetic: "[ˈskruːtənaɪz]", meaning: 'v. 仔细检查，细看', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'tentative', phonetic: "[ˈtentətɪv]", meaning: 'a. 试探性的，暂定的', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'vindicate', phonetic: "[ˈvɪndɪkeɪt]", meaning: 'v. 证明无罪，辩护', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'warrant', phonetic: "[ˈwɔːrənt]", meaning: 'v. 保证，授权 n. 许可证', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'zealous', phonetic: "[ˈzeləs]", meaning: 'a. 热心的，热情的', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isFamiliar: false, learned: true },
    { word: 'abandon', phonetic: "[əˈbændən]", meaning: 'v. 放弃；遗弃', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'ability', phonetic: "[əˈbɪləti]", meaning: 'n. 能力；才能', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'able', phonetic: "[ˈeɪbl]", meaning: 'a. 能够的；有能力的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'about', phonetic: "[əˈbaʊt]", meaning: 'prep. 关于；大约', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'above', phonetic: "[əˈbʌv]", meaning: 'prep. 在...上面', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'abroad', phonetic: "[əˈbrɔːd]", meaning: 'ad. 到国外；在国外', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'absence', phonetic: "[ˈæbsəns]", meaning: 'n. 缺席；缺乏', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'absolute', phonetic: "[ˈæbsəluːt]", meaning: 'a. 绝对的；完全的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'absorb', phonetic: "[əbˈzɔːrb]", meaning: 'v. 吸收；理解', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'abstract', phonetic: "[ˈæbstrækt]", meaning: 'a. 抽象的 n. 摘要', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'abundant', phonetic: "[əˈbʌndənt]", meaning: 'a. 丰富的；充裕的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'abuse', phonetic: "[əˈbjuːs]", meaning: 'v./n. 滥用；虐待', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'academic', phonetic: "[ˌækəˈdemɪk]", meaning: 'a. 学术的；学院的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'accelerate', phonetic: "[əkˈseləreɪt]", meaning: 'v. 加速；促进', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'accept', phonetic: "[əkˈsept]", meaning: 'v. 接受；认可', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'access', phonetic: "[ˈækses]", meaning: 'n. 进入；访问 v. 访问', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'accident', phonetic: "[ˈæksɪdənt]", meaning: 'n. 事故；意外', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'accomplish', phonetic: "[əˈkʌmplɪʃ]", meaning: 'v. 完成；实现', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'account', phonetic: "[əˈkaʊnt]", meaning: 'n. 账户；叙述 v. 解释', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
    { word: 'accurate', phonetic: "[ˈækjərət]", meaning: 'a. 准确的；精确的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isFamiliar: false, learned: false },
];
async function seed() {
    console.log('🚀 开始初始化 DailyWord 数据库...\n');
    const connection = await (0, typeorm_1.createConnection)({
        type: 'mysql',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 3306,
        username: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'dailyword',
        entities: [dictionary_category_entity_1.DictionaryCategory, dictionary_entity_1.Dictionary, word_entity_1.Word, list_entity_1.WordList, user_entity_1.User],
        synchronize: true,
        logging: true,
    });
    const categoryRepo = connection.getRepository(dictionary_category_entity_1.DictionaryCategory);
    const categoryCount = await categoryRepo.count();
    if (categoryCount === 0) {
        await categoryRepo.insert(mockCategories);
        console.log(`✅ 成功写入 ${mockCategories.length} 条词典分类\n`);
    }
    else {
        console.log(`⏭️  dictionary_categories 表已有 ${categoryCount} 条记录，跳过\n`);
    }
    const dictRepo = connection.getRepository(dictionary_entity_1.Dictionary);
    const dictCount = await dictRepo.count();
    if (dictCount === 0) {
        await dictRepo.insert(mockDictionaries);
        console.log(`✅ 成功写入 ${mockDictionaries.length} 条词典\n`);
    }
    else {
        console.log(`⏭️  dictionaries 表已有 ${dictCount} 条记录，跳过\n`);
    }
    const listRepo = connection.getRepository(list_entity_1.WordList);
    const listCount = await listRepo.count();
    if (listCount === 0) {
        await listRepo.insert(mockLists);
        console.log(`✅ 成功写入 ${mockLists.length} 条列表\n`);
    }
    else {
        console.log(`⏭️  lists 表已有 ${listCount} 条记录，跳过\n`);
    }
    const userRepo = connection.getRepository(user_entity_1.User);
    const userCount = await userRepo.count();
    if (userCount === 0) {
        await userRepo.insert(mockUsers);
        console.log(`✅ 成功写入 ${mockUsers.length} 个用户 (demo/demo123)\n`);
    }
    else {
        console.log(`⏭️  users 表已有 ${userCount} 条记录，跳过\n`);
    }
    const wordRepo = connection.getRepository(word_entity_1.Word);
    const wordCount = await wordRepo.count();
    if (wordCount === 0) {
        await wordRepo.insert(mockWords);
        console.log(`✅ 成功写入 ${mockWords.length} 条单词\n`);
    }
    else {
        console.log(`⏭️  words 表已有 ${wordCount} 条记录，跳过\n`);
    }
    console.log('🎉 数据库初始化完成！');
    await connection.close();
}
seed().catch(err => {
    console.error('❌ 初始化失败:', err);
    process.exit(1);
});
//# sourceMappingURL=seed-all.js.map