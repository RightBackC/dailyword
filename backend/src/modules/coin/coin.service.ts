import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CoinRecord } from './coin-record.entity';
import { CoinTask } from './coin-task.entity';
import { CoinRedeem } from './coin-redeem.entity';

@Injectable()
export class CoinService {
  constructor(
    @InjectRepository(CoinRecord)
    private coinRecordRepository: Repository<CoinRecord>,
    @InjectRepository(CoinTask)
    private coinTaskRepository: Repository<CoinTask>,
    @InjectRepository(CoinRedeem)
    private coinRedeemRepository: Repository<CoinRedeem>,
  ) {}

  // Coin Records
  async getCoinRecords(): Promise<CoinRecord[]> {
    return this.coinRecordRepository.find({ order: { id: 'DESC' } });
  }

  async addCoinRecord(record: Partial<CoinRecord>): Promise<CoinRecord> {
    const newRecord = this.coinRecordRepository.create(record);
    return this.coinRecordRepository.save(newRecord);
  }

  async clearCoinRecords(): Promise<void> {
    await this.coinRecordRepository.clear();
  }

  // Coin Tasks
  async getCoinTasks(): Promise<CoinTask[]> {
    return this.coinTaskRepository.find({ where: { active: true } });
  }

  async createCoinTask(task: Partial<CoinTask>): Promise<CoinTask> {
    const newTask = this.coinTaskRepository.create(task);
    return this.coinTaskRepository.save(newTask);
  }

  // Coin Redeems
  async getCoinRedeems(): Promise<CoinRedeem[]> {
    return this.coinRedeemRepository.find({ where: { active: true } });
  }

  async createCoinRedeem(redeem: Partial<CoinRedeem>): Promise<CoinRedeem> {
    const newRedeem = this.coinRedeemRepository.create(redeem);
    return this.coinRedeemRepository.save(newRedeem);
  }
}
