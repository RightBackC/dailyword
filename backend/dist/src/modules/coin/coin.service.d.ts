import { Repository } from 'typeorm';
import { CoinRecord } from './coin-record.entity';
export declare class CoinService {
    private coinRecordRepository;
    constructor(coinRecordRepository: Repository<CoinRecord>);
    getCoinRecords(): Promise<CoinRecord[]>;
    addCoinRecord(record: Partial<CoinRecord>): Promise<CoinRecord>;
    clearCoinRecords(): Promise<void>;
}
