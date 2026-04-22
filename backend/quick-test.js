const http = require('http');

const tests = [
  { name: '获取用户信息', url: 'http://localhost:3000/api/users/1' },
  { name: '获取硬币任务', url: 'http://localhost:3000/api/coinTasks' },
  { name: '获取兑换项目', url: 'http://localhost:3000/api/coinRedeems' },
  { name: '获取学习档案', url: 'http://localhost:3000/api/learningProfile' },
];

function test(endpoint) {
  return new Promise((resolve) => {
    const url = new URL(endpoint.url);
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ name: endpoint.name, status: res.statusCode, data: json });
        } catch (e) {
          resolve({ name: endpoint.name, status: res.statusCode, data: data });
        }
      });
    }).on('error', err => resolve({ name: endpoint.name, error: err.message }));
  });
}

async function run() {
  console.log('🔍 检查后端数据返回...\n');
  for (const t of tests) {
    try {
      const result = await test(t);
      console.log(`✅ ${result.name}`);
      console.log(`   状态码: ${result.status}`);

      if (result.data) {
        if (result.data.success) {
          const d = result.data.data;
          if (Array.isArray(d)) {
            console.log(`   数据条数: ${d.length}`);
            if (d.length > 0) console.log(`   第一条:`, JSON.stringify(d[0]).substring(0, 120));
          } else {
            console.log(`   数据:`, JSON.stringify(d).substring(0, 200));
          }
        } else {
          console.log(`   失败: ${result.data.message}`);
        }
      }
    } catch (err) {
      console.log(`   ❌ 异常: ${err.message}`);
    }
    console.log('');
  }
}

run();
