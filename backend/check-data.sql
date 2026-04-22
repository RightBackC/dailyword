-- 检查用户数据
SELECT id, username, nickname, userCode, registerDate, loginType, planName, coins, wordLimit, limitUsed 
FROM users 
WHERE id = 1;

-- 检查硬币任务
SELECT * FROM coin_tasks;

-- 检查兑换项目
SELECT * FROM coin_redeems;

-- 检查学习档案
SELECT * FROM learning_profiles;
