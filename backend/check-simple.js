const mysql = require('mysql2/promise');

async function checkData() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Cmqmysql',
    database: 'dailyword'
  });

  console.log('=== 用户数据 ===');
  const [users] = await connection.execute(
    'SELECT id, username, nickname, userCode, registerDate, loginType, planName, coins, wordLimit, limitUsed FROM users WHERE id = 1'
  );
  console.log(JSON.stringify(users[0], null, 2));

  console.log('\n=== 硬币任务 ===');
  const [tasks] = await connection.execute('SELECT * FROM coin_tasks');
  console.log(`共 ${tasks.length} 条任务`);
  tasks.forEach(t => console.log(`  ${t.id}. ${t.title} - ${t.reward}`));

  console.log('\n=== 兑换项目 ===');
  const [redeems] = await connection.execute('SELECT * FROM coin_redeems');
  console.log(`共 ${redeems.length} 条兑换`);
  redeems.forEach(r => console.log(`  ${r.id}. ${r.title} - ${r.cost} 硬币`));

  console.log('\n=== 学习档案 ===');
  const [profiles] = await connection.execute('SELECT * FROM learning_profiles');
  console.log(JSON.stringify(profiles[0], null, 2));

  await connection.end();
}

checkData().catch(console.error);
