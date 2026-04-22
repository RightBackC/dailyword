/**
 * DailyWord 硬币数据初始化脚本
 * 运行命令: npx ts-node src/seed-coin-data.ts
 */
import 'dotenv/config';
import { createConnection } from 'typeorm';
import { CoinTask } from './modules/coin/coin-task.entity';
import { CoinRedeem } from './modules/coin/coin-redeem.entity';

const mockCoinTasks = [
  { title: '每日签到', reward: '+1 硬币', active: true },
  { title: '学习10个单词', reward: '+5 硬币', active: true },
  { title: '完成今日计划', reward: '+10 硬币', active: true },
  { title: '打卡连续3天', reward: '+15 硬币', active: true },
  { title: '打卡连续7天', reward: '+30 硬币', active: true },
  { title: '打卡连续30天', reward: '+100 硬币', active: true },
];

const mockCoinRedeems = [
  { title: '每日签到', cost: 0, active: true },
  { title: '解锁词库', cost: 50, active: true },
  { title: '跳过广告', cost: 100, active: true },
  { title: '自定义主题', cost: 200, active: true },
  { title: '导出学习报告', cost: 150, active: true },
];

async function seed() {
  console.log('🚀 开始初始化硬币数据...\n');

  const connection = await createConnection({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'dailyword',
    entities: [CoinTask, CoinRedeem],
    synchronize: false,
    logging: false,
  });

  // 初始化 Coin Tasks
  const taskRepo = connection.getRepository(CoinTask);
  const taskCount = await taskRepo.count();
  if (taskCount === 0) {
    await taskRepo.insert(mockCoinTasks);
    console.log(`✅ 成功写入 ${mockCoinTasks.length} 条硬币任务`);
  } else {
    console.log(`⏭️  coin_tasks 表已有 ${taskCount} 条记录，跳过`);
  }

  // 初始化 Coin Redeems
  const redeemRepo = connection.getRepository(CoinRedeem);
  const redeemCount = await redeemRepo.count();
  if (redeemCount === 0) {
    await redeemRepo.insert(mockCoinRedeems);
    console.log(`✅ 成功写入 ${mockCoinRedeems.length} 条兑换项目`);
  } else {
    console.log(`⏭️  coin_redeems 表已有 ${redeemCount} 条记录，跳过`);
  }

  console.log('\n🎉 硬币数据初始化完成！');
  await connection.close();
}

seed().catch(err => {
  console.error('❌ 初始化失败:', err);
  process.exit(1);
});
