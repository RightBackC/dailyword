import { Controller, Get, Post, Delete, Body, ValidationPipe } from '@nestjs/common';
import { CoinService } from './coin.service';
import { CreateCoinTaskDto, CreateCoinRedeemDto } from '../../common/dto/validators';

@Controller('api')
export class CoinController {
  constructor(private readonly coinService: CoinService) {}

  // Coin Records
  @Get('coinRecords')
  getCoinRecords() {
    return this.coinService.getCoinRecords();
  }

  @Post('coinRecords')
  addCoinRecord(@Body() record: any) {
    return this.coinService.addCoinRecord(record);
  }

  @Delete('coinRecords')
  clearCoinRecords() {
    return this.coinService.clearCoinRecords();
  }

  // Coin Tasks
  @Get('coinTasks')
  getCoinTasks() {
    return this.coinService.getCoinTasks();
  }

  @Post('coinTasks')
  createCoinTask(@Body(ValidationPipe) body: CreateCoinTaskDto) {
    return this.coinService.createCoinTask(body);
  }

  // Coin Redeems
  @Get('coinRedeems')
  getCoinRedeems() {
    return this.coinService.getCoinRedeems();
  }

  @Post('coinRedeems')
  createCoinRedeem(@Body(ValidationPipe) body: CreateCoinRedeemDto) {
    return this.coinService.createCoinRedeem(body);
  }
}
