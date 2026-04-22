import { Repository } from 'typeorm';
import { CoinRecord } from './coin-record.entity';
import { CoinTask } from './coin-task.entity';
import { CoinRedeem } from './coin-redeem.entity';
export declare class CoinService {
    private coinRecordRepository;
    private coinTaskRepository;
    private coinRedeemRepository;
    constructor(coinRecordRepository: Repository<CoinRecord>, coinTaskRepository: Repository<CoinTask>, coinRedeemRepository: Repository<CoinRedeem>);
    getCoinRecords(): Promise<CoinRecord[]>;
    addCoinRecord(record: Partial<CoinRecord>): Promise<CoinRecord>;
    clearCoinRecords(): Promise<void>;
    getCoinTasks(): Promise<CoinTask[]>;
    createCoinTask(task: Partial<CoinTask>): Promise<CoinTask>;
    getCoinRedeems(): Promise<CoinRedeem[]>;
    createCoinRedeem(redeem: Partial<CoinRedeem>): Promise<CoinRedeem>;
}
