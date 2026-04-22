import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoinRecord } from './coin-record.entity';
import { CoinTask } from './coin-task.entity';
import { CoinRedeem } from './coin-redeem.entity';
import { CoinService } from './coin.service';
import { CoinController } from './coin.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CoinRecord, CoinTask, CoinRedeem])],
  controllers: [CoinController],
  providers: [CoinService],
  exports: [CoinService],
})
export class CoinModule {}
