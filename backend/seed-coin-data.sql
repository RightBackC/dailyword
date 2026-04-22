-- 初始化硬币任务和兑换数据
-- 运行: mysql -u root -pCmqmysql dailyword < seed-coin-data.sql

-- 清空现有数据（可选）
DELETE FROM coin_tasks;
DELETE FROM coin_redeems;

-- 插入默认任务
INSERT INTO coin_tasks (id, title, reward, active) VALUES
(1, '每日签到', '+1 硬币', true),
(2, '学习10个单词', '+5 硬币', true),
(3, '完成今日计划', '+10 硬币', true),
(4, '打卡连续3天', '+15 硬币', true),
(5, '打卡连续7天', '+30 硬币', true),
(6, '打卡连续30天', '+100 硬币', true);

-- 插入默认兑换项
INSERT INTO coin_redeems (id, title, cost, active) VALUES
(1, '每日签到', 0, true),
(2, '解锁词库', 50, true),
(3, '跳过广告', 100, true),
(4, '自定义主题', 200, true),
(5, '导出学习报告', 150, true);

-- 查看结果
SELECT * FROM coin_tasks;
SELECT * FROM coin_redeems;
