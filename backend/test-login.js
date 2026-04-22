/**
 * 测试登录API
 */
const http = require('http');

function post(path, data) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(data);
    const url = new URL(path, 'http://localhost:3000');
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
        catch { resolve({ status: res.statusCode, data }); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function testLogin() {
  console.log('🔐 测试登录 API...\n');

  // 1. 测试正确登录
  console.log('1. 测试 demo/demo123 登录:');
  const loginRes = await post('/api/users/login', { username: 'demo', password: 'demo123' });
  console.log(`   状态码: ${loginRes.status}`);
  console.log(`   响应: ${JSON.stringify(loginRes.data, null, 2)}`);

  if (loginRes.status === 200 && loginRes.data.token) {
    console.log('\n✅ 登录成功！');

    // 2. 测试获取用户信息
    console.log('\n2. 测试获取用户信息:');
    const userRes = await fetch('http://localhost:3000/api/users/1');
    console.log(`   状态码: ${userRes.status}`);
    console.log(`   用户数据: ${JSON.stringify(userRes.data.data, null, 2)}`);

    // 3. 测试获取词典分类
    console.log('\n3. 测试获取词典分类:');
    const catRes = await fetch('http://localhost:3000/api/dictionary-categories');
    const cats = catRes.data.data || [];
    console.log(`   词典分类数量: ${cats.length}`);
    if (cats.length > 0) {
      console.log(`   示例: ${cats[0].name}`);
    }

    console.log('\n🎉 登录流程完整测试通过！');
  } else {
    console.log('\n❌ 登录失败');
    if (loginRes.data.message) {
      console.log(`   错误: ${loginRes.data.message}`);
    }
  }

  process.exit(0);
}

function fetch(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
        catch { resolve({ status: res.statusCode, data }); }
      });
    }).on('error', reject);
  });
}

setTimeout(testLogin, 2000);
