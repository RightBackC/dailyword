"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoinService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const coin_record_entity_1 = require("./coin-record.entity");
const coin_task_entity_1 = require("./coin-task.entity");
const coin_redeem_entity_1 = require("./coin-redeem.entity");
let CoinService = class CoinService {
    constructor(coinRecordRepository, coinTaskRepository, coinRedeemRepository) {
        this.coinRecordRepository = coinRecordRepository;
        this.coinTaskRepository = coinTaskRepository;
        this.coinRedeemRepository = coinRedeemRepository;
    }
    async getCoinRecords() {
        return this.coinRecordRepository.find({ order: { id: 'DESC' } });
    }
    async addCoinRecord(record) {
        const newRecord = this.coinRecordRepository.create(record);
        return this.coinRecordRepository.save(newRecord);
    }
    async clearCoinRecords() {
        await this.coinRecordRepository.clear();
    }
    async getCoinTasks() {
        return this.coinTaskRepository.find({ where: { active: true } });
    }
    async createCoinTask(task) {
        const newTask = this.coinTaskRepository.create(task);
        return this.coinTaskRepository.save(newTask);
    }
    async getCoinRedeems() {
        return this.coinRedeemRepository.find({ where: { active: true } });
    }
    async createCoinRedeem(redeem) {
        const newRedeem = this.coinRedeemRepository.create(redeem);
        return this.coinRedeemRepository.save(newRedeem);
    }
};
exports.CoinService = CoinService;
exports.CoinService = CoinService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(coin_record_entity_1.CoinRecord)),
    __param(1, (0, typeorm_1.InjectRepository)(coin_task_entity_1.CoinTask)),
    __param(2, (0, typeorm_1.InjectRepository)(coin_redeem_entity_1.CoinRedeem)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], CoinService);
//# sourceMappingURL=coin.service.js.map