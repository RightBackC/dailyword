const http = require('http');

const testEndpoints = [
  { method: 'GET', url: 'http://localhost:3000/api/dictionary-categories', name: '词典分类' },
  { method: 'GET', url: 'http://localhost:3000/api/dictionaries?categoryId=cat_abroad', name: '留学分类词典' },
  { method: 'GET', url: 'http://localhost:3000/api/words?dictionaryId=dict_ielts&listId=List1', name: '雅思List1单词' },
  { method: 'GET', url: 'http://localhost:3000/api/lists', name: '词库列表' },
  { method: 'GET', url: 'http://localhost:3000/api/users/1', name: '用户信息' },
  { method: 'POST', url: 'http://localhost:3000/api/users/login', body: { username: 'demo', password: 'demo123' }, name: '用户登录' },
];

function makeRequest(endpoint) {
  return new Promise((resolve) => {
    const url = new URL(endpoint.url);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: endpoint.method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ name: endpoint.name, success: true, status: res.statusCode, data: json });
        } catch (e) {
          resolve({ name: endpoint.name, success: true, status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', (err) => {
      resolve({ name: endpoint.name, success: false, error: err.message });
    });

    if (endpoint.body) {
      req.write(JSON.stringify(endpoint.body));
    }

    req.end();
  });
}

async function runTests() {
  console.log('🚀 开始测试 DailyWord 后端 API...\n');

  for (const endpoint of testEndpoints) {
    try {
      const result = await makeRequest(endpoint);
      console.log(`✅ ${endpoint.method} ${endpoint.name}`);

      if (result.success) {
        console.log(`   状态码: ${result.status}`);

        // 显示数据结构
        if (result.data && result.data.success) {
          const data = result.data.data;
          if (Array.isArray(data)) {
            console.log(`   返回 ${data.length} 条记录`);

            // 显示第一条记录的字段
            if (data.length > 0) {
              const sample = data[0];
              if (typeof sample === 'object') {
                console.log(`   字段: ${Object.keys(sample).join(', ')}`);
                // 显示实际值
                if (sample.id) console.log(`   示例: id=${sample.id}, name=${sample.name || sample.word || 'N/A'}`);
              }
            }
          } else if (typeof data === 'object') {
            console.log(`   字段: ${Object.keys(data).join(', ')}`);
          }
        } else if (result.data && !result.data.success) {
          console.log(`   错误: ${result.data.message || result.data.error}`);
        }
      } else {
        console.log(`   ❌ 失败: ${result.error}`);
      }
    } catch (err) {
      console.log(`   ❌ 异常: ${err.message}`);
    }

    console.log('');
  }

  console.log('🎉 测试完成！');
}

runTests();
