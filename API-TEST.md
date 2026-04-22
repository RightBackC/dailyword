# API 测试脚本

## 1. 测试响应格式统一性

### 请求用户信息
```bash
curl -s http://localhost:3000/api/users/1 | python -m json.tool
```

预期响应格式：
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "demo",
    "coins": 0,
    ...
  },
  "message": "操作成功"
}
```

### 请求词典分类
```bash
curl -s http://localhost:3000/api/dictionary-categories | python -m json.tool
```

### 请求单词列表
```bash
curl -s "http://localhost:3000/api/words?dictionaryId=dict_ielts" | python -m json.tool
```

## 2. 测试参数验证

### 测试学习档案更新（缺少必填字段）
```bash
curl -X PUT http://localhost:3000/api/learningProfile \
  -H "Content-Type: application/json" \
  -d '{"dailyWords": "invalid"}' | python -m json.tool
```

预期：返回 400 错误，格式为：
```json
{
  "success": false,
  "error": "请求失败",
  "message": "...",
  "data": null
}
```

### 测试打卡（正确格式）
```bash
curl -X POST http://localhost:3000/api/punch \
  -H "Content-Type: application/json" \
  -d '{"date": "2026-04-17"}' | python -m json.tool
```

### 测试硬币更新
```bash
curl -X PUT http://localhost:3000/api/users/1/coins \
  -H "Content-Type: application/json" \
  -d '{"coins": 100}' | python -m json.tool
```

## 3. 测试数据库种子数据

```bash
# 查看 IELTS 单词数量
curl -s "http://localhost:3000/api/words?dictionaryId=dict_ielts" | python -c "import sys,json; data=json.load(sys.stdin); print(f'IELTS单词数: {len(data)}')"

# 查看 Senior 单词数量
curl -s "http://localhost:3000/api/words?dictionaryId=dict_senior" | python -c "import sys,json; data=json.load(sys.stdin); print(f'Senior单词数: {len(data)}')"

# 查看 CET4 单词数量
curl -s "http://localhost:3000/api/words?dictionaryId=dict_cet4" | python -c "import sys,json; data=json.load(sys.stdin); print(f'CET4单词数: {len(data)}')"

# 统计所有词典
curl -s http://localhost:3000/api/dictionaries | python -c "import sys,json; dicts=json.load(sys.stdin); print(f'词典总数: {len(dicts)}'); [print(f\"  {d['name']}: {d['totalWords']}词\") for d in dicts]"
```

## 4. 测试硬币同步逻辑

### 步骤1：查看初始硬币
```bash
curl -s http://localhost:3000/api/users/1 | python -c "import sys,json; print(f\"初始硬币: {json.load(sys.stdin)['data']['coins']}\")"
```

### 步骤2：打卡获取奖励
```bash
curl -X POST http://localhost:3000/api/punch \
  -H "Content-Type: application/json" \
  -d '{"date": "2026-04-17"}'
```

### 步骤3：验证硬币增加
```bash
curl -s http://localhost:3000/api/users/1 | python -c "import sys,json; print(f\"打卡后硬币: {json.load(sys.stdin)['data']['coins']}\")"
```

---

## 快速测试所有关键 API（单行命令）

```bash
# 测试统一响应格式
curl -s http://localhost:3000/api/dictionary-categories | python -m json.tool | head -20

# 测试单词查询
curl -s "http://localhost:3000/api/words?dictionaryId=dict_ielts" | python -m json.tool | head -10

# 测试学习档案
curl -s http://localhost:3000/api/learningProfile | python -m json.tool

# 测试硬币任务
curl -s http://localhost:3000/api/coinTasks | python -m json.tool

# 测试打卡
curl -X POST http://localhost:3000/api/punch -H "Content-Type: application/json" -d '{"date":"2026-04-17"}'
```

---

## 前端测试

```bash
cd ../src
ng serve

# 访问 http://localhost:4200
# 检查：
# 1. 词典选择页面是否显示所有词典
# 2. 单词列表是否正确加载
# 3. 打卡功能是否正常
# 4. 硬币余额是否正确显示和更新
```
