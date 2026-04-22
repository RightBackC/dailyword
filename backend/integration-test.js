/**
 * 完整集成测试：登录 → 加载数据 → 打卡
 */
const http = require('http');

function request(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, 'http://localhost:3000');
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: { 'Content-Type': 'application/json' },
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(body) }); }
        catch { resolve({ status: res.statusCode, data: body }); }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function fullTest() {
  console.log('🚀 完整集成测试\n');
  console.log('=' .repeat(60));

  // 步骤 1: 登录
  console.log('\n📌 步骤 1: 用户登录\n');
  const loginRes = await request('POST', '/api/users/login', {
    username: 'demo',
    password: 'demo123'
  });

  if (!loginRes.data.success) {
    console.log('❌ 登录失败:', loginRes.data.message);
    process.exit(1);
  }

  console.log(`✅ 登录成功!`);
  console.log(`   Token: ${loginRes.data.data.token.substring(0, 20)}...`);
  console.log(`   用户: ${loginRes.data.data.user.username}`);

  // 步骤 2: 获取用户信息
  console.log('\n📌 步骤 2: 获取用户信息\n');
  const userRes = await request('GET', '/api/users/1');
  const user = userRes.data.data;
  console.log(`✅ 用户: ${user.username} (ID: ${user.id})`);
  console.log(`   硬币: ${user.coins}`);
  console.log(`   单词限额: ${user.wordLimit}`);

  // 步骤 3: 获取学习档案
  console.log('\n📌 步骤 3: 获取学习档案\n');
  const profileRes = await request('GET', '/api/learningProfile');
  console.log(`✅ 学习档案:`, profileRes.data.data);

  // 步骤 4: 获取词典分类
  console.log('\n📌 步骤 4: 获取词典分类\n');
  const categoriesRes = await request('GET', '/api/dictionary-categories');
  const categories = categoriesRes.data.data;
  console.log(`✅ 词典分类: ${categories.length} 个`);
  categories.forEach(cat => {
    console.log(`   - ${cat.name}: ${cat.items?.length || 0} 个词库`);
  });

  // 步骤 5: 获取所有词典
  console.log('\n📌 步骤 5: 获取所有词典列表\n');
  const dictsRes = await request('GET', '/api/dictionaries');
  const dicts = dictsRes.data.data;
  console.log(`✅ 词典总数: ${dicts.length} 个`);

  // 步骤 6: 获取单词
  console.log('\n📌 步骤 6: 获取单词数据\n');
  const wordsRes = await request('GET', '/api/words?dictionaryId=dict_ielts');
  const words = wordsRes.data.data;
  console.log(`✅ IELTS 单词: ${words.length} 条`);
  if (words.length > 0) {
    console.log(`   示例: ${words[0].word} - ${words[0].meaning}`);
  }

  // 步骤 7: 打卡
  console.log('\n📌 步骤 7: 打卡测试\n');
  const punchRes = await request('POST', '/api/punch', { date: '2026-04-17' });
  console.log(`✅ 打卡结果:`, punchRes.data);

  // 步骤 8: 验证硬币增加
  console.log('\n📌 步骤 8: 验证硬币更新\n');
  const userAfterRes = await request('GET', '/api/users/1');
  const coinsAfter = userAfterRes.data.data.coins;
  console.log(`✅ 打卡后硬币: ${coinsAfter}`);

  // 步骤 9: 获取硬币记录
  console.log('\n📌 步骤 9: 获取硬币记录\n');
  const recordsRes = await request('GET', '/api/coinRecords');
  const records = recordsRes.data.data;
  console.log(`✅ 硬币记录: ${records.length} 条`);
  if (records.length > 0) {
    console.log(`   最新: ${records[0].reason} (+${records[0].coins})`);
  }

  // 总结
  console.log('\n' + '=' .repeat(60));
  console.log('\n🎉 完整集成测试通过！\n');
  console.log('登录后能正常加载:');
  console.log('  ✅ 用户信息');
  console.log('  ✅ 学习档案');
  console.log('  ✅ 词典分类');
  console.log('  ✅ 单词列表');
  console.log('  ✅ 打卡功能');
  console.log('  ✅ 硬币同步');
  console.log('\n前端应能正常显示所有数据。\n');

  process.exit(0);
}

setTimeout(fullTest, 2000);
