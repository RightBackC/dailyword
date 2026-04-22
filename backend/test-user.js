// 测试后端用户数据
const http = require('http');

http.get('http://localhost:3000/api/users/1', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('状态码:', res.statusCode);
    try {
      const json = JSON.parse(data);
      console.log('用户数据:', JSON.stringify(json, null, 2));
    } catch (e) {
      console.log('原始响应:', data);
    }
  });
}).on('error', err => {
  console.error('请求失败:', err.message);
});
