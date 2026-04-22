-- 创建默认用户 demo/demo123
-- 密码: demo123 (明文，仅用于测试)
INSERT INTO users (id, username, nickname, userCode, registerDate, loginType, planName, coins, wordLimit, limitUsed)
VALUES (1, 'demo', 'Demo User', 'DEMO001', CURDATE(), 'local', '当前词库', 0, 240, 0)
ON DUPLICATE KEY UPDATE username = VALUES(username);

-- 验证插入结果
SELECT * FROM users WHERE id = 1;
