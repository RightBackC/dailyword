/**
 * 数据库种子数据完整性验证
 * 运行: node verify-seed.js
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

function request(path) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    http.get(url.href, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    }).on('error', reject);
  });
}

async function verifySeedData() {
  console.log('🌱 验证数据库种子数据填充情况\n');
  console.log('=' .repeat(60));

  try {
    // 获取所有词典
    const dictRes = await request('/api/dictionaries');
    const dictionaries = dictRes.data.data;

    console.log(`\n📚 词典总数: ${dictionaries.length} 个\n`);

    let totalWords = 0;
    let filledCount = 0;
    let emptyCount = 0;

    // 逐个检查每个词典的单词数
    for (const dict of dictionaries) {
      const wordRes = await request(`/api/words?dictionaryId=${dict.code}`);
      const wordCount = wordRes.data.data?.length || 0;
      totalWords += wordCount;

      const status = wordCount > 0 ? '✅' : '⚠️';
      console.log(`  ${status} ${dict.name} (${dict.code}): ${wordCount} 条单词`);

      if (wordCount > 0) filledCount++;
      else emptyCount++;
    }

    console.log(`\n📊 统计汇总:`);
    console.log(`   已填充词典: ${filledCount} 个`);
    console.log(`   空词典: ${emptyCount} 个`);
    console.log(`   单词总数: ${totalWords} 条`);

    // 验证期望的词典
    console.log(`\n🔍 关键词典验证:`);

    const expectedDicts = [
      { code: 'dict_ielts', name: '雅思核心词汇', expected: 33 },
      { code: 'dict_senior', name: '高考核心词汇', expected: 20 },
      { code: 'dict_cet4', name: '四级核心词汇', expected: 125 },
      { code: 'dict_cet6', name: '六级核心词汇', expected: 125 },
      { code: 'dict_kaoyan', name: '考研英语大纲词汇', expected: 200 },
      { code: 'dict_pri_pep', name: '人教版小学词汇', expected: 86 },
    ];

    let allCorrect = true;
    for (const expected of expectedDicts) {
      const res = await request(`/api/words?dictionaryId=${expected.code}`);
      const actual = res.data.data?.length || 0;
      const match = actual === expected.expected;
      const icon = match ? '✅' : '❌';
      console.log(`  ${icon} ${expected.name}: 期望 ${expected.expected}, 实际 ${actual}`);
      if (!match) allCorrect = false;
    }

    console.log(`\n` + '=' .repeat(60));
    if (allCorrect && emptyCount === 0) {
      console.log('🎉 种子数据填充完整！所有词典都有数据。');
    } else if (emptyCount > 0) {
      console.log(`⚠️  还有 ${emptyCount} 个词典未填充数据`);
    } else {
      console.log('⚠️  部分词典数据与期望不符');
    }

  } catch (e) {
    console.error('❌ 验证失败:', e.message);
    process.exit(1);
  }

  process.exit(0);
}

setTimeout(() => {
  verifySeedData().catch(err => {
    console.error('脚本错误:', err);
    process.exit(1);
  });
}, 1000);
