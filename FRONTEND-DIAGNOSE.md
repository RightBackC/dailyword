# DailyWord 前端数据问题诊断

## 🔍 问题现象
- 用户登录成功
- 但首页数据为空（单词、词库、计划等）

## 📋 诊断步骤

### 步骤1：检查后端是否运行
```bash
# 应该看到 "Backend server is running on http://localhost:3000"
curl http://localhost:3000/api/dictionary-categories
```

### 步骤2：检查前端是否正确代理到后端
前端通过 `proxy.conf.json` 将 `/api` 代理到 `http://localhost:3000`

确保 Angular 开发服务器已启动：
```bash
cd d:\StudyProjects\AngularProjects\dailyword
ng serve
# 或
npm start
```

访问：http://localhost:4200

### 步骤3：打开浏览器控制台检查API调用

按 F12 打开开发者工具，在 Console 中运行：

```javascript
// 测试1：检查学习档案
fetch('/api/learningProfile')
  .then(r => r.json())
  .then(console.log)
  .catch(console.error);

// 测试2：检查用户信息
fetch('/api/users/1')
  .then(r => r.json())
  .then(console.log);

// 测试3：检查词典分类
fetch('/api/dictionary-categories')
  .then(r => r.json())
  .then(data => {
    console.log('分类数量:', data.success ? data.data.length : 'error');
    console.log('第一条分类:', data.success ? data.data[0] : data);
  });
```

## 🐛 已知问题与修复

### 问题1：登录接口路径错误 ❌
**错误**: 前端调用 `/api/login`，后端是 `/api/users/login`

**已修复**: `src/app/services/auth.service.ts` 第16行已改为 `/api/users/login`

### 问题2：学习档案 dictionaryId 为空 ❌
**问题**: 后端返回的 `dictionaryId` 是空字符串 `""`，导致 WordService.getWords() 返回空

**自动修复方案**（已实现）:
- `LearningProfileService` 在加载学习档案时，如果检测到 `dictionaryId` 为空，会自动设置为默认值 `dict_ielts`

**手动触发修复**:
在浏览器控制台运行：
```javascript
// 方法1：重新加载页面（触发loadFromBackend）
location.reload();

// 方法2：手动设置
fetch('/api/learningProfile', { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ dictionaryId: 'dict_ielts', dailyWords: 50, initialized: true }) });
```

### 问题3：MockApiInterceptor 可能返回错误数据 ⚠️
某些API被Mock拦截器拦截，返回硬编码数据（可能导致编码问题）

**检查**: 查看 Network 标签页，确认请求是否到达了 `http://localhost:3000`

**临时禁用Mock**（调试用）:
注释掉 `app.module.ts` 中的：
```typescript
// { provide: HTTP_INTERCEPTORS, useClass: MockApiInterceptor, multi: true }
```

## ✅ 验证修复

### 1. 重新编译并启动前端
```bash
cd d:\StudyProjects\AngularProjects\dailyword
ng serve
```

### 2. 登录测试
1. 访问 http://localhost:4200
2. 点击"账号密码登录"
3. 输入：`demo` / `demo123`
4. 应该跳转到学习页面

### 3. 检查首页数据
登录后查看首页，应该显示：
- ✅ 用户名: Demo User
- ✅ 计划名: 雅思核心词汇（如果设置了dictionaryId）
- ✅ 硬币数: 0
- ✅ 单词上限: 240
- ✅ 已背单词: 12 (或更多，取决于learned标记)

### 4. 检查学习页面
进入学习页面后，应该看到：
- ✅ 今日单词列表���显示12个雅思词汇）
- ✅ 单词音标、释义正常显示

## 🛠️ 快速修复脚本

在浏览器控制台运行以下脚本，一键修复所有问题：

```javascript
(async () => {
  console.log('🔧 开始修复...');

  // 1. 设置学习档案
  await fetch('/api/learningProfile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dictionaryId: 'dict_ielts',
      dailyWords: 10,
      initialized: true,
      startDate: new Date().toISOString().split('T')[0]
    })
  });
  console.log('✅ 学习档案已初始化');

  // 2. 刷新页面
  setTimeout(() => {
    console.log('🔄 刷新页面...');
    location.reload();
  }, 1000);
})();
```

## 📊 预期数据状态

修复后，后端应返回：

**学习档案** (`GET /api/learningProfile`):
```json
{
  "success": true,
  "data": {
    "id": 1,
    "dictionaryId": "dict_ielts",  // ← 修复后应有值
    "dailyWords": 10,
    "initialized": true,
    "startDate": "2026-04-18",
    "reviewIntervals": [1,2,4,7,15]
  }
}
```

**单词列表** (`GET /api/words?dictionaryId=dict_ielts`):
```json
{
  "success": true,
  "data": [
    { "id": 1, "word": "analyze", "phonetic": "[ˈænəlaɪz]", "meaning": "v. 分析，细察，分解", ... },
    ...
  ]
}
```

## 🎯 如果问题依旧

1. **检查浏览器Network标签**
   - 查看所有 `/api/*` 请求
   - 确认状态码是 200
   - 查看响应内容

2. **检查控制台错误**
   - 按 F12 → Console
   - 查找红色错误信息

3. **验证后端运行**
   ```bash
   curl http://localhost:3000/api/users/1
   # 应该返回用户JSON数据
   ```

4. **清除本地缓存**
   ```javascript
   localStorage.clear();
   location.reload();
   ```

## 📝 修改文件清单

已修改的文件：
- ✅ `src/app/services/auth.service.ts` - 修复登录接口路径
- ✅ `src/app/services/learning-profile.service.ts` - 自动初始化学习档案
- ✅ `src/app/interceptors/mock-api.interceptor.ts` - 修复编码问题

---

**最后更新**: 2026-04-18  
**问题状态**: 已识别并修复中
