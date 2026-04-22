import { CoinService } from './coin.service';
import { CreateCoinTaskDto, CreateCoinRedeemDto } from '../../common/dto/validators';
export declare class CoinController {
    private readonly coinService;
    constructor(coinService: CoinService);
    getCoinRecords(): Promise<import("./coin-record.entity").CoinRecord[]>;
    addCoinRecord(record: any): Promise<import("./coin-record.entity").CoinRecord>;
    clearCoinRecords(): Promise<void>;
    getCoinTasks(): Promise<import("./coin-task.entity").CoinTask[]>;
    createCoinTask(body: CreateCoinTaskDto): Promise<import("./coin-task.entity").CoinTask>;
    getCoinRedeems(): Promise<import("./coin-redeem.entity").CoinRedeem[]>;
    createCoinRedeem(body: CreateCoinRedeemDto): Promise<import("./coin-redeem.entity").CoinRedeem>;
}
