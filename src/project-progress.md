#项目进度记录

## 真机测试时使用的服务器启动命令
```
ng serve --host 0.0.0.0 --port 4200
```
## 新增组件命令
```
ng generate component <组件名>
```

## 2026-4-16 (后端 P0 完善) - 测试验证通过
- **新增 dictionaries 表及实体**：
  - 创建 `backend/src/modules/dictionary/dictionary.entity.ts`
  - 创建 `backend/src/seed-dictionaries.ts` 种子脚本
- **新增 lists 种子脚本**：
  - 创建 `backend/src/seed-lists.ts`
- **新增统一初始化脚本**：
  - 创建 `backend/src/seed-all.ts` - 一键初始化所有数据
  - 添加 `npm run seed` 命令
- **后端 API 完善**：
  - Dictionary 模块添加 `GET /api/dictionaries?categoryId=` API（按 categoryId 查询）
  - Word 模块添加 `GET /api/words?dictionaryId=&listId=` 接口
  - Word 模块添加 `GET /api/words/by-dictionary/:dictionaryId` 接口
- **前端联调优化**：
  - `ListService` 支持 queryParams 传递 dictionaryId
  - `VocabItem` 模型添加 categoryId 字段
  - mock 拦截器保留 dictionary-categories 和 dictionaries（已走真实后端）
- **API 测试验证通过**：
  - `GET /api/dictionaries?categoryId=cat_abroad` - 返回3条词典
  - `GET /api/words?dictionaryId=dict_ielts` - 返回33条单词
  - `GET /api/words?dictionaryId=dict_ielts&listId=List1` - 返回12条单词
  - `GET /api/words/by-dictionary/dict_ielts` - 返回33条单词
  - `GET /api/users` - 返回1条用户
  - `GET /api/learnedCount` - 返回1

## 2025-10-24
- 完成了项目的基本框架搭建。

## 2025-11-1
- 待完成：将数据获取方式改为用mock模拟后端
- 待完成：完成单词列表左右滑动的样式显示和功能
- 结果：未完成，报错，接口请求有问题

## 2025-11-2
- 待完善：在各页面加登录判断逻辑，完善功能和页面
- 待完成：解决昨天的报错
- 结果：未完成

## 2025-11-3
- 待完成：解决模拟后端的问题

## 2025-11-8
- 实现新页面——计划表
  - 实现了基本的页面样式
  - 点击对应格子后会跳转到相应的单词学习页面（使用queryParams传参）
  - 在单词学习界面长按完成打卡后，表格上对应的格子会变为已打卡状态
- 存在的问题：
  - 通过表格点击后跳转到的study页面，不显示底部导航栏
  - 通过表格点击后跳转到的study页面，长按打卡后该信息不消失（只有list1可以，其余不可以）
  - 通过表格点击后跳转到的study页面，长按打卡后计划表对应的格子变成已打卡状态（只有list1可以，其余不可以）

## 2025-11-9
  - 解决了昨天的问题
    - （底部导航栏的显示问题是因为导航栏中的路由判断有问题，BottomNavComponent 的 shouldShowNav() 方法只允许在精确匹配 /study 路由时才显示导航栏，而从计划表点击进入的学习页面路由包含查询参数（如 /study?list=List1&day=1&task=0），导致无法匹配）
  - 添加了格子锁的功能和显示，当前天的单词全部打卡完成后才能解锁下一个day的单词

## 2025-11-23
  - 大体解决了mock模拟后端的问题，目前study页面可以正常从mock数据中获取单词列表，但打卡部分还存在一点瑕疵
  - 加入生词本的右滑按钮已实现，但样式还可以稍微再改进
  - study和生词本的左滑进行编辑和删除的按钮还没做

## 2025-12-7
  - 增加了长按单词进入在线词典搜索的功能（仅完善了study页面，wordbook页面还需要改进完善）
  - 增加了左滑露出删除和编辑按钮的功能

## 2026-1-10
  - 完成了目前已有的所有数据的mock化

## 2026-1-11
  - 实现了study页面标题下拉列表中的四种单词排序方式

## 2026-3-12
  - 修复了study页单词排序方式的小问题
  - 完成了study页单词左滑的删除和编辑功能，对左滑右滑的按钮显示进行了略微的修改优化
  - 实现了study页面加入移除生词本、加入熟词本的功能，实现页面通信
  - 完成了wordbook页面的左滑显示
  - *待解决的问题：wordbook页的编辑和删除功能还未实现，需要修改和添加*

## 2026-3-13
  - 实现了wordbook页的编辑和删除功能
  - 将主页的已背单词量改为了动态获取
  - *待实现：练一练、错词本、主页数据动态获取，切换词典等*

## 2026-3-20
  - 实现了主页数据动态获取
  - 硬币页的硬币数据在实现动态获取时遇到了问题还没解决

## 2026-3-25
  - 实现了硬币页硬币余额的动态获取
  - 实现了练一练页面和功能
  - 实现了study页的搜索功能

## 2026-3-26
  - 实现了导出页面和功能
  - 实现了错题本
  - 修复了打卡页无打卡显示的问题

## 2026-3-27 ~ 2026-3-29
  - 实现了study页和wordbook页进入的设置页
  - 实现了home页进入的设置页
  - 实现了计划页右上角调整页面的样式
  - 初步重构了单词数据结构，从写死list到从dictionary中获取list，还未完成

## 2026-3-30
  - 完成了单词数据结构的重构
  - 实现了选择词库的两个页面
  - *最后只需要修复完善一些小细节前端就要基本完工了！*
  
## 2026-3-31
  - 实现了复习周期选择页面
  - 实现了计划查看页（此处新建计划的查看计划表和查看单词表选项还存在问题）
  - 实现了单词上限页（样式还可以再微调）
  - 实现了帮助与反馈页
  - *分享按钮还没做*
  - *还需要统一每个页面的左右空隙*
  - *查看是否还有需要mock化的数据将其mock化*

## 2026-4-2
  - 修复了打卡页日历上不显示打卡完成的问题
  - 修复了一天多次奖励硬币的问题
  - 实现了home页分享给朋友按钮功能（显示已复制）
  - *待完善：统一各页面左右两侧的空隙*
  - *待完成：查看是否还有未mock化的数据，完成mock化

## 2026-4-3
  - 统一了各页面左右两侧的空隙

## 2026-4-3 (后端)
  - 创建了 MySQL 数据库 `dailyword`
  - 配置了环境变量 (.env) 管理数据库连接
  - 修复了 tsconfig.json 和实体文件的兼容性问题
  - 成功启动了 NestJS 后端服务 (http://localhost:3000)
  - 植入了初始数据（默认用户、词典分类、学习档案）
  - 所有 API 接口测试通过:
    - GET /api/users
    - GET /api/dictionary-categories
    - GET /api/learningProfile
  - *待完成：前后端联调、更多种子数据、功能完善*

## 2026-4-3 (硬币 API)
  - 创建了 CoinTask 实体（硬币任务）
  - 创建了 CoinRedeem 实体（奖励兑换）
  - 更新了 CoinModule、CoinService、CoinController
  - 添加了硬币任务种子数据（8条）：
    - 每日打卡、学习10/50个单词、完成复习、连续打卡7/30天、分享给朋友、首次登录
  - 添加了奖励兑换种子数据（7条）：
    - 解锁自定义复习计划、解锁高级词库、去除广告、自定义主题、导出数据权限、云同步功能、每日双倍硬币
  - 新增 API 接口：
    - GET /api/coinTasks - 获取硬币任务列表
    - POST /api/coinTasks - 创建硬币任务（管理员用）
    - GET /api/coinRedeems - 获取奖励兑换列表
    - POST /api/coinRedeems - 创建奖励兑换（管理员用）

## 2026-4-3 (学习记录 API)
  - 创建了 PunchDate 实体（打卡日期）
  - 创建了 StudyRecord 实体（单词学习记录）
  - 新增 API 接口：
    - GET /api/punchDates - 获取打卡日期列表
    - POST /api/punch - 打卡
    - DELETE /api/punchDates - 清空打卡记录
    - GET /api/studyRecords - 获取所有学习记录
    - GET /api/studyRecords/:wordId - 获取指定单词学习记录
    - POST /api/studyRecords - 更新学习记录
    - GET /api/learnedCount - 获取已学习单词数

## 2026-4-3 (前端接真实后端)
  - 移除了 `HttpClientInMemoryWebApiModule`：`angular-in-memory-web-api` 会在浏览器内拦截 `/api/users` 等请求，导致永远走内存 mock、代理与 MySQL 不生效
  - 仍保留 `MockApiInterceptor`，继续 mock `dictionary-categories`、`dictionaries`、`words`、`lists`（数据库暂无完整词书时学习页仍可用）
  - 硬币显示若仍偏大：主页为 `用户表硬币 + localStorage(user_coins)`，可清除站点本地存储中的 `user_coins` 后刷新以对齐数据库
