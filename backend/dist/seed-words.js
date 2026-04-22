"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const typeorm_1 = require("typeorm");
const word_entity_1 = require("./modules/word/word.entity");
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
    const connection = await (0, typeorm_1.createConnection)({
        type: 'mysql',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 3306,
        username: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'dailyword',
        entities: [word_entity_1.Word],
        synchronize: false,
        logging: true,
    });
    const repo = connection.getRepository(word_entity_1.Word);
    const existing = await repo.count();
    if (existing > 0) {
        console.log(`words 表已有 ${existing} 条记录，跳过写入。`);
    }
    else {
        await repo.insert(mockWords);
        console.log(`成功写入 ${mockWords.length} 条单词到数据库。`);
    }
    await connection.close();
}
seed().catch(console.error);
//# sourceMappingURL=seed-words.js.map