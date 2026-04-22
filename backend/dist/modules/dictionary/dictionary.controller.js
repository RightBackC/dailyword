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
exports.DictionaryController = void 0;
const common_1 = require("@nestjs/common");
const dictionary_service_1 = require("./dictionary.service");
let DictionaryController = class DictionaryController {
    constructor(dictionaryService) {
        this.dictionaryService = dictionaryService;
    }
    findAllCategories() {
        return this.dictionaryService.findAllCategories();
    }
    findDictionaries(categoryId) {
        if (categoryId) {
            return this.dictionaryService.findDictionariesByCategory(categoryId);
        }
        return this.dictionaryService.findAll();
    }
    findDictionary(id) {
        return this.dictionaryService.findDictionaryById(parseInt(id));
    }
};
exports.DictionaryController = DictionaryController;
__decorate([
    (0, common_1.Get)('dictionary-categories'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DictionaryController.prototype, "findAllCategories", null);
__decorate([
    (0, common_1.Get)('dictionaries'),
    __param(0, (0, common_1.Query)('categoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DictionaryController.prototype, "findDictionaries", null);
__decorate([
    (0, common_1.Get)('dictionaries/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DictionaryController.prototype, "findDictionary", null);
exports.DictionaryController = DictionaryController = __decorate([
    (0, common_1.Controller)('api'),
    __metadata("design:paramtypes", [dictionary_service_1.DictionaryService])
], DictionaryController);
//# sourceMappingURL=dictionary.controller.js.map