require('dotenv').config();
const { createConnection } = require('typeorm');
const { User } = require('./src/modules/user/user.entity');

async function checkUser() {
  const conn = await createConnection({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'dailyword',
    entities: [User],
    synchronize: false,
    logging: false,
  });

  const userRepo = conn.getRepository(User);
  const user = await userRepo.findOne({ where: { id: 1 } });

  if (user) {
    console.log('✅ 用户信息:');
    console.log('   id:', user.id);
    console.log('   username:', user.username);
    console.log('   nickname:', user.nickname);
    console.log('   userCode:', user.userCode);
    console.log('   registerDate:', user.registerDate);
    console.log('   loginType:', user.loginType);
    console.log('   planName:', user.planName);
    console.log('   coins:', user.coins);
    console.log('   wordLimit:', user.wordLimit);
    console.log('   limitUsed:', user.limitUsed);
  } else {
    console.log('❌ 未找到用户');
  }

  await conn.close();
}

checkUser().catch(console.error);
