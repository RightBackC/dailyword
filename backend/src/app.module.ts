import 'dotenv/config';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './modules/user/user.module';
import { DictionaryModule } from './modules/dictionary/dictionary.module';
import { WordModule } from './modules/word/word.module';
import { CoinModule } from './modules/coin/coin.module';
import { LearningModule } from './modules/learning/learning.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 3306,
      username: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'dailyword',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: false, // 开发环境下禁用自动同步表结构，避免 JSON 字段默认值问题
      logging: false,
    }),
    UserModule,
    DictionaryModule,
    WordModule,
    CoinModule,
    LearningModule,
  ],
})
export class AppModule {}
