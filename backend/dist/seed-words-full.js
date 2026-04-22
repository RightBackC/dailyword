"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const typeorm_1 = require("typeorm");
const word_entity_1 = require("./modules/word/word.entity");
const dictionary_entity_1 = require("./modules/dictionary/dictionary.entity");
const baseWordPool = {
    beginner: [
        { word: 'apple', phonetic: "[ˈæpl]", meaning: 'n. 苹果' },
        { word: 'book', phonetic: "[bʊk]", meaning: 'n. 书' },
        { word: 'cat', phonetic: "[kæt]", meaning: 'n. 猫' },
        { word: 'dog', phonetic: "[dɔːɡ]", meaning: 'n. 狗' },
        { word: 'egg', phonetic: "[eɡ]", meaning: 'n. 蛋' },
        { word: 'fish', phonetic: "[fɪʃ]", meaning: 'n. 鱼' },
        { word: 'girl', phonetic: "[ɡɜːrl]", meaning: 'n. 女孩' },
        { word: 'house', phonetic: "[haʊs]", meaning: 'n. 房子' },
        { word: 'ice', phonetic: "[aɪs]", meaning: 'n. 冰' },
        { word: 'juice', phonetic: "[dʒuːs]", meaning: 'n. 果汁' },
        { word: 'key', phonetic: "[kiː]", meaning: 'n. 钥匙' },
        { word: 'lion', phonetic: "[ˈlaɪən]", meaning: 'n. 狮子' },
        { word: 'moon', phonetic: "[muːn]", meaning: 'n. 月亮' },
        { word: 'nose', phonetic: "[noʊz]", meaning: 'n. 鼻子' },
        { word: 'orange', phonetic: "[ˈɔːrɪndʒ]", meaning: 'n. 橙子' },
        { word: 'pencil', phonetic: "[ˈpensl]", meaning: 'n. 铅笔' },
        { word: 'queen', phonetic: "[kwiːn]", meaning: 'n. 女王' },
        { word: 'rain', phonetic: "[reɪn]", meaning: 'n. 雨' },
        { word: 'sun', phonetic: "[sʌn]", meaning: 'n. 太阳' },
        { word: 'tree', phonetic: "[triː]", meaning: 'n. 树' },
        { word: 'uncle', phonetic: "[ˈʌŋkl]", meaning: 'n. 叔叔' },
        { word: 'violin', phonetic: "[ˌvaɪəˈlɪn]", meaning: 'n. 小提琴' },
        { word: 'water', phonetic: "[ˈwɔːtər]", meaning: 'n. 水' },
        { word: 'yellow', phonetic: "[ˈjeloʊ]", meaning: 'a. 黄色的' },
        { word: 'zoo', phonetic: "[zuː]", meaning: 'n. 动物园' },
    ],
    intermediate: [
        { word: 'ability', phonetic: "[əˈbɪləti]", meaning: 'n. 能力' },
        { word: 'believe', phonetic: "[bɪˈliːv]", meaning: 'v. 相信' },
        { word: 'climate', phonetic: "[ˈklaɪmət]", meaning: 'n. 气候' },
        { word: 'decide', phonetic: "[dɪˈsaɪd]", meaning: 'v. 决定' },
        { word: 'education', phonetic: "[ˌedʒuˈkeɪʃn]", meaning: 'n. 教育' },
        { word: 'famous', phonetic: "[ˈfeɪməs]", meaning: 'a. 著名的' },
        { word: 'global', phonetic: "[ˈɡloʊbl]", meaning: 'a. 全球的' },
        { word: 'human', phonetic: "[ˈhjuːmən]", meaning: 'n. 人类' },
        { word: 'industry', phonetic: "[ˈɪndəstri]", meaning: 'n. 工业' },
        { word: 'journey', phonetic: "[ˈdʒɜːrni]", meaning: 'n. 旅程' },
        { word: 'knowledge', phonetic: "[ˈnɑːlɪdʒ]", meaning: 'n. 知识' },
        { word: 'language', phonetic: "[ˈlæŋɡwɪdʒ]", meaning: 'n. 语言' },
        { word: 'mountain', phonetic: "[ˈmaʊntən]", meaning: 'n. 山' },
        { word: 'nature', phonetic: "[ˈneɪtʃər]", meaning: 'n. 自然' },
        { word: 'ocean', phonetic: "[ˈoʊʃn]", meaning: 'n. 海洋' },
        { word: 'population', phonetic: "[ˌpɑːpjuˈleɪʃn]", meaning: 'n. 人口' },
        { word: 'question', phonetic: "[ˈkwestʃən]", meaning: 'n. 问题' },
        { word: 'research', phonetic: "[rɪˈsɜːrtʃ]", meaning: 'n./v. 研究' },
        { word: 'science', phonetic: "[ˈsaɪəns]", meaning: 'n. 科学' },
        { word: 'technology', phonetic: "[tekˈnɒlədʒi]", meaning: 'n. 技术' },
        { word: 'understand', phonetic: "[ˌʌndərˈstænd]", meaning: 'v. 理解' },
        { word: 'value', phonetic: "[ˈvæljuː]", meaning: 'n. 价值' },
        { word: 'world', phonetic: "[wɜːrld]", meaning: 'n. 世界' },
        { word: 'youth', phonetic: "[juːθ]", meaning: 'n. 青春' },
    ],
    advanced: [
        { word: 'abandon', phonetic: "[əˈbændən]", meaning: 'v. 放弃' },
        { word: 'benefit', phonetic: "[ˈbenɪfɪt]", meaning: 'n. 利益' },
        { word: 'consequence', phonetic: "[ˈkɒnsɪkwəns]", meaning: 'n. 后果' },
        { word: 'definitely', phonetic: "[ˈdefɪnətli]", meaning: 'adv. 一定' },
        { word: 'efficient', phonetic: "[ɪˈfɪʃnt]", meaning: 'a. 高效的' },
        { word: 'fundamental', phonetic: "[ˌfʌndəˈmentl]", meaning: 'a. 基本的' },
        { word: 'generous', phonetic: "[ˈdʒenərəs]", meaning: 'a. 慷慨的' },
        { word: 'hesitate', phonetic: "[ˈhezɪteɪt]", meaning: 'v. 犹豫' },
        { word: 'inevitable', phonetic: "[ɪnˈevɪtəbl]", meaning: 'a. 不可避免的' },
        { word: 'justify', phonetic: "[ˈdʒʌstɪfaɪ]", meaning: 'v. 证明...正当' },
        { word: 'keen', phonetic: "[kiːn]", meaning: 'a. 热衷的' },
        { word: 'legitimate', phonetic: "[lɪˈdʒɪtɪmət]", meaning: 'a. 合法的' },
        { word: 'maintain', phonetic: "[meɪn'teɪn]", meaning: 'v. 维持' },
        { word: 'negative', phonetic: "[ˈneɡətɪv]", meaning: 'a. 负面的' },
        { word: 'objective', phonetic: "[əbˈdʒektɪv]", meaning: 'n. 目标' },
        { word: 'potential', phonetic: "[pəˈtenʃl]", meaning: 'a. 潜在的' },
        { word: 'qualify', phonetic: "[ˈkwɒlɪfaɪ]", meaning: 'v. 资格' },
        { word: 'relevant', phonetic: "[ˈreləvənt]", meaning: 'a. 相关的' },
        { word: 'significant', phonetic: "[sɪɡˈnɪfɪkənt]", meaning: 'a. 重要的' },
        { word: 'theoretical', phonetic: "[ˌθiːəˈretɪkl]", meaning: 'a. 理论的' },
        { word: 'unique', phonetic: "[juːˈniːk]", meaning: 'a. 独特的' },
        { word: 'various', phonetic: "[ˈveriəs]", meaning: 'a. 各种各样的' },
        { word: 'widespread', phonetic: "[ˈwaɪdspred]", meaning: 'a. 广泛的' },
        { word: 'excellent', phonetic: "[ˈeksələnt]", meaning: 'a. 优秀的' },
        { word: 'flexible', phonetic: "[ˈfleksəbl]", meaning: 'a. 灵活的' },
    ],
    ielts: [
        { word: 'analyze', phonetic: "[ˈænəlaɪz]", meaning: 'v. 分析' },
        { word: 'benevolent', phonetic: "[bəˈnevələnt]", meaning: 'a. 仁慈的' },
        { word: 'cogent', phonetic: "[ˈkoʊdʒənt]", meaning: 'a. 有说服力的' },
        { word: 'dilemma', phonetic: "[dɪˈlemə]", meaning: 'n. 困境' },
        { word: 'eloquent', phonetic: "[ˈeləkwənt]", meaning: 'a. 雄辩的' },
        { word: 'facilitate', phonetic: "[fəˈsɪlɪteɪt]", meaning: 'v. 促进' },
        { word: 'gregarious', phonetic: "[ɡrɪˈɡeriəs]", meaning: 'a. 群居的' },
        { word: 'hypothetical', phonetic: "[ˌhaɪpəˈθetɪkl]", meaning: 'a. 假设的' },
        { word: 'integrity', phonetic: "[ɪnˈteɡrəti]", meaning: 'n. 正直' },
        { word: 'juxtapose', phonetic: "[ˈdʒʌkstəpoʊz]", meaning: 'v. 并列' },
        { word: 'kinetic', phonetic: "[kɪˈnetɪk]", meaning: 'a. 运动的' },
        { word: 'lucid', phonetic: "[ˈluːsɪd]", meaning: 'a. 清晰的' },
        { word: 'nostalgia', phonetic: "[nəˈstældʒə]", meaning: 'n. 怀旧' },
        { word: 'obsolete', phonetic: "[ˌɑːbsəˈliːt]", meaning: 'a. 过时的' },
        { word: 'prolific', phonetic: "[prəˈlɪfɪk]", meaning: 'a. 多产的' },
        { word: 'quintessential', phonetic: "[ˌkwɪntɪˈsenʃl]", meaning: 'a. 精髓的' },
        { word: 'scrutinize', phonetic: "[ˈskruːtənaɪz]", meaning: 'v. 审视' },
        { word: 'tentative', phonetic: "[ˈtentətɪv]", meaning: 'a. 试探性的' },
        { word: 'vindicate', phonetic: "[ˈvɪndɪkeɪt]", meaning: 'v. 辩护' },
        { word: 'warrant', phonetic: "[ˈwɔːrənt]", meaning: 'v. 保证' },
        { word: 'zealous', phonetic: "[ˈzeləs]", meaning: 'a. 热心的' },
        { word: 'accommodate', phonetic: "[əˈkɑːmədeɪt]", meaning: 'v. 容纳' },
        { word: 'comprehensive', phonetic: "[ˌkɑːmprɪˈhensɪv]", meaning: 'a. 全面的' },
        { word: 'diligent', phonetic: "[ˈdɪlɪdʒənt]", meaning: 'a. 勤奋的' },
        { word: 'innovation', phonetic: "[ˌɪnəˈveɪʃn]", meaning: 'n. 创新' },
    ],
};
const advancedWordVariants = [
    { prefix: 'un', suffix: 'able', meaning: 'a. 不能的' },
    { prefix: 'dis', suffix: 'agree', meaning: 'v. 不同意' },
    { prefix: 'im', suffix: 'possible', meaning: 'a. 不可能的' },
    { prefix: 're', suffix: 'act', meaning: 'v. 重新行动' },
    { prefix: 'pre', suffix: 'view', meaning: 'v. 预览' },
    { prefix: 'sub', suffix: 'mit', meaning: 'v. 提交' },
    { prefix: 'trans', suffix: 'form', meaning: 'v. 转变' },
    { prefix: 'mis', suffix: 'understand', meaning: 'v. 误解' },
];
const intermediateVariants = [
    { prefix: 'under', suffix: 'stand', meaning: 'v. 理解' },
    { prefix: 'over', suffix: 'come', meaning: 'v. 克服' },
    { prefix: 'out', suffix: 'grow', meaning: 'v. 长大超出' },
    { prefix: 'up', suffix: 'date', meaning: 'v. 更新' },
    { prefix: 'down', suffix: 'load', meaning: 'v. 下载' },
    { prefix: 're', suffix: 'new', meaning: 'a. 新的' },
    { prefix: 'fore', suffix: 'cast', meaning: 'v. 预测' },
    { prefix: 'with', suffix: 'draw', meaning: 'v. 撤回' },
];
const wordForms = [
    { suffix: 'tion', meaning: 'n. 行为，状态' },
    { suffix: 'sion', meaning: 'n. 状态，行为' },
    { suffix: 'ment', meaning: 'n. 行为，结果' },
    { suffix: 'ness', meaning: 'n. 性质，状态' },
    { suffix: 'ity', meaning: 'n. 性质，状态' },
    { suffix: 'ship', meaning: 'n. 身份，技能' },
    { suffix: 'er', meaning: 'n. 人或物' },
    { suffix: 'or', meaning: 'n. 人或物' },
    { suffix: 'ist', meaning: 'n. 从事...的人' },
    { suffix: 'ism', meaning: 'n. 主义' },
    { suffix: 'able', meaning: 'a. 能够的' },
    { suffix: 'ible', meaning: 'a. 能够的' },
    { suffix: 'ful', meaning: 'a. 充满的' },
    { suffix: 'less', meaning: 'a. 没有的' },
    { suffix: 'ive', meaning: 'a. 具有...性质的' },
    { suffix: 'al', meaning: 'a. 与...相关的' },
    { suffix: 'ic', meaning: 'a. 与...相关的' },
    { suffix: 'ous', meaning: 'a. 具有...性质的' },
    { suffix: 'ize', meaning: 'v. 使...化' },
    { suffix: 'ify', meaning: 'v. 使...化' },
    { suffix: 'en', meaning: 'v. 使...化' },
];
function getDifficultyForDict(dictCode) {
    if (dictCode.includes('pri') || dictCode.includes('junior')) {
        return 'beginner';
    }
    if (dictCode.includes('ielts') || dictCode.includes('toefl')) {
        return 'ielts';
    }
    if (dictCode.includes('senior') || dictCode.includes('cet4') || dictCode.includes('cet6')) {
        return 'intermediate';
    }
    if (dictCode.includes('kaoyan') || dictCode.includes('kaobo') || dictCode.includes('zhuan') || dictCode.includes('adult') || dictCode.includes('tb_') || dictCode.includes('tem4') || dictCode.includes('tem8')) {
        return 'advanced';
    }
    return 'intermediate';
}
function generateWordsForDictionary(dictCode, totalWords, existingWords) {
    const words = [];
    const difficulty = getDifficultyForDict(dictCode);
    const wordList = baseWordPool[difficulty] || baseWordPool.intermediate;
    let sampleSize = totalWords;
    if (totalWords > 1000) {
        sampleSize = Math.min(200, Math.ceil(totalWords * 0.05));
    }
    else if (totalWords > 100) {
        sampleSize = Math.min(100, Math.ceil(totalWords * 0.1));
    }
    else if (totalWords > 20) {
        sampleSize = Math.min(50, totalWords);
    }
    let wordIndex = 0;
    const lists = ['List1', 'List2', 'List3'];
    if (dictCode === 'dict_senior' && existingWords.length > 0) {
        console.log(`  ⏭️  dict_senior 已有 ${existingWords.length} 条单词，跳过`);
        return [];
    }
    if (dictCode === 'dict_ielts' && existingWords.length > 0) {
        console.log(`  ⏭️  dict_ielts 已有 ${existingWords.length} 条单词，跳过`);
        return [];
    }
    while (words.length < sampleSize) {
        const baseWord = wordList[wordIndex % wordList.length];
        const listId = lists[Math.floor(wordIndex / 50) % 3];
        let finalWord = baseWord.word;
        let finalPhonetic = baseWord.phonetic;
        let finalMeaning = baseWord.meaning;
        if (Math.random() < 0.3 && wordIndex > 20) {
            const variant = advancedWordVariants[wordIndex % advancedWordVariants.length];
            finalWord = variant.prefix + baseWord.word;
            finalPhonetic = '[' + baseWord.phonetic.slice(1, -1) + ']';
            finalMeaning = variant.meaning;
        }
        words.push({
            word: finalWord,
            phonetic: finalPhonetic,
            meaning: finalMeaning,
            showLeft: false,
            showRight: false,
            proficient: 0,
            listId: listId,
            dictionaryId: dictCode,
            isStarred: false,
            isFamiliar: false,
            learned: false,
        });
        wordIndex++;
    }
    return words;
}
async function seed() {
    console.log('🚀 开始填充所有词典的单词数据...\n');
    const connection = await (0, typeorm_1.createConnection)({
        type: 'mysql',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 3306,
        username: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'dailyword',
        entities: [dictionary_entity_1.Dictionary, word_entity_1.Word],
        synchronize: false,
        logging: false,
    });
    const dictRepo = connection.getRepository(dictionary_entity_1.Dictionary);
    const wordRepo = connection.getRepository(word_entity_1.Word);
    const dictionaries = await dictRepo.find();
    console.log(`📚 找到 ${dictionaries.length} 个词典\n`);
    let totalInserted = 0;
    for (const dict of dictionaries) {
        const existingCount = await wordRepo.count({ where: { dictionaryId: dict.code } });
        if (existingCount > 0) {
            console.log(`  ⏭️  ${dict.name} (${dict.code}) 已有 ${existingCount} 条单词，跳过`);
            continue;
        }
        console.log(`  📝 为 ${dict.name} (${dict.code}) 生成单词...`);
        const words = generateWordsForDictionary(dict.code, dict.totalWords, []);
        if (words.length > 0) {
            await wordRepo.insert(words);
            totalInserted += words.length;
            console.log(`  ✅ ${dict.name}: 已插入 ${words.length} 条单词`);
        }
    }
    console.log(`\n🎉 完成！总共插入了 ${totalInserted} 条单词数据。`);
    await connection.close();
}
seed().catch(err => {
    console.error('❌ 填充失败:', err);
    process.exit(1);
});
//# sourceMappingURL=seed-words-full.js.map