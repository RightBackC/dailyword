import { CoinService } from './coin.service';
export declare class CoinController {
    private readonly coinService;
    constructor(coinService: CoinService);
    getCoinRecords(): Promise<import("./coin-record.entity").CoinRecord[]>;
    addCoinRecord(record: any): Promise<import("./coin-record.entity").CoinRecord>;
    clearCoinRecords(): Promise<void>;
}
