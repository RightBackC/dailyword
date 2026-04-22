-- 修复学习档案，设置默认词典为 dict_ielts
UPDATE learning_profiles 
SET dictionaryId = 'dict_ielts', 
    initialized = true, 
    dailyWords = 10,
    startDate = CURDATE(),
    reviewIntervals = JSON_ARRAY(1, 2, 4, 7, 15)
WHERE id = 1;

-- 查看更新结果
SELECT * FROM learning_profiles;
