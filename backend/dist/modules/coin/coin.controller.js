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
exports.CoinController = void 0;
const common_1 = require("@nestjs/common");
const coin_service_1 = require("./coin.service");
const validators_1 = require("../../common/dto/validators");
let CoinController = class CoinController {
    constructor(coinService) {
        this.coinService = coinService;
    }
    getCoinRecords() {
        return this.coinService.getCoinRecords();
    }
    addCoinRecord(record) {
        return this.coinService.addCoinRecord(record);
    }
    clearCoinRecords() {
        return this.coinService.clearCoinRecords();
    }
    getCoinTasks() {
        return this.coinService.getCoinTasks();
    }
    createCoinTask(body) {
        return this.coinService.createCoinTask(body);
    }
    getCoinRedeems() {
        return this.coinService.getCoinRedeems();
    }
    createCoinRedeem(body) {
        return this.coinService.createCoinRedeem(body);
    }
};
exports.CoinController = CoinController;
__decorate([
    (0, common_1.Get)('coinRecords'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CoinController.prototype, "getCoinRecords", null);
__decorate([
    (0, common_1.Post)('coinRecords'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CoinController.prototype, "addCoinRecord", null);
__decorate([
    (0, common_1.Delete)('coinRecords'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CoinController.prototype, "clearCoinRecords", null);
__decorate([
    (0, common_1.Get)('coinTasks'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CoinController.prototype, "getCoinTasks", null);
__decorate([
    (0, common_1.Post)('coinTasks'),
    __param(0, (0, common_1.Body)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [validators_1.CreateCoinTaskDto]),
    __metadata("design:returntype", void 0)
], CoinController.prototype, "createCoinTask", null);
__decorate([
    (0, common_1.Get)('coinRedeems'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CoinController.prototype, "getCoinRedeems", null);
__decorate([
    (0, common_1.Post)('coinRedeems'),
    __param(0, (0, common_1.Body)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [validators_1.CreateCoinRedeemDto]),
    __metadata("design:returntype", void 0)
], CoinController.prototype, "createCoinRedeem", null);
exports.CoinController = CoinController = __decorate([
    (0, common_1.Controller)('api'),
    __metadata("design:paramtypes", [coin_service_1.CoinService])
], CoinController);
//# sourceMappingURL=coin.controller.js.map