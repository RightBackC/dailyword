// 前端 API 连接性测试
// 在浏览器控制台运行此脚本，或使用 Node.js 测试

const tests = [
  {
    name: '用户登录',
    test: () => fetch('http://localhost:3000/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'demo', password: 'demo123' })
    }).then(r => r.json())
  },
  {
    name: '获取用户信息',
    test: () => fetch('http://localhost:3000/api/users/1')
      .then(r => r.json())
  },
  {
    name: '获取学习档案',
    test: () => fetch('http://localhost:3000/api/learningProfile')
      .then(r => r.json())
  },
  {
    name: '获取词典分类',
    test: () => fetch('http://localhost:3000/api/dictionary-categories')
      .then(r => r.json())
  },
  {
    name: '获取单词 (dict_ielts)',
    test: () => fetch('http://localhost:3000/api/words?dictionaryId=dict_ielts')
      .then(r => r.json())
  },
  {
    name: '获取词库列表',
    test: () => fetch('http://localhost:3000/api/lists')
      .then(r => r.json())
  }
];

async function runTests() {
  console.log('🔍 开始测试前端 API 连接...\n');

  for (const test of tests) {
    try {
      const start = Date.now();
      const result = await test.test();
      const time = Date.now() - start;

      console.log(`✅ ${test.name}`);
      console.log(`   耗时: ${time}ms`);

      if (result.success) {
        const data = result.data;
        if (Array.isArray(data)) {
          console.log(`   数据条数: ${data.length}`);
          if (data.length > 0) {
            console.log(`   示例:`, JSON.stringify(data[0]).substring(0, 100));
          }
        } else if (typeof data === 'object') {
          console.log(`   字段: ${Object.keys(data).join(', ')}`);
          console.log(`   值:`, data);
        }
      } else {
        console.log(`   ❌ 失败: ${result.message || result.error}`);
      }
    } catch (err) {
      console.log(`   ❌ 异常: ${err.message}`);
    }
    console.log('');
  }

  console.log('🎯 测试完成！');
}

runTests();
