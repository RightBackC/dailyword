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
exports.WordController = void 0;
const common_1 = require("@nestjs/common");
const word_service_1 = require("./word.service");
const validators_1 = require("../../common/dto/validators");
let WordController = class WordController {
    constructor(wordService) {
        this.wordService = wordService;
    }
    findWords(dictionaryId, listId) {
        if (dictionaryId && listId) {
            return this.wordService.findWordsByDictionaryAndList(dictionaryId, listId);
        }
        if (dictionaryId) {
            return this.wordService.findWordsByDictionary(dictionaryId);
        }
        return this.wordService.findAllWords();
    }
    findWordsByDictionary(dictionaryId) {
        return this.wordService.findWordsByDictionary(dictionaryId);
    }
    findWordsByDictionaryAndList(dictionaryId, listId) {
        if (!dictionaryId || !listId) {
            return [];
        }
        return this.wordService.findWordsByDictionaryAndList(dictionaryId, listId);
    }
    findWordById(id) {
        return this.wordService.findWordById(parseInt(id));
    }
    updateWord(id, body) {
        return this.wordService.updateWord(parseInt(id), body);
    }
    addToWordbook(word) {
        return this.wordService.addToWordbook(word);
    }
    findAllWordbook() {
        return this.wordService.findAllWordbook();
    }
    removeFromWordbook(id) {
        return this.wordService.removeFromWordbook(parseInt(id));
    }
    async getProfs(listName) {
        const parts = listName.split('_');
        const listId = parts[0];
        const dictionaryId = parts[1];
        return this.wordService.findProfByList(listId, dictionaryId);
    }
    async updateProfs(payload) {
        const parts = payload.listName.split('_');
        const listId = parts[0];
        const dictionaryId = parts[1];
        return this.wordService.updateProf(listId, dictionaryId, payload.data);
    }
    findAllLists() {
        return this.wordService.findAllLists();
    }
};
exports.WordController = WordController;
__decorate([
    (0, common_1.Get)('words'),
    __param(0, (0, common_1.Query)('dictionaryId')),
    __param(1, (0, common_1.Query)('listId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], WordController.prototype, "findWords", null);
__decorate([
    (0, common_1.Get)('words/by-dictionary/:dictionaryId'),
    __param(0, (0, common_1.Param)('dictionaryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WordController.prototype, "findWordsByDictionary", null);
__decorate([
    (0, common_1.Get)('words/by-list'),
    __param(0, (0, common_1.Query)('dictionaryId')),
    __param(1, (0, common_1.Query)('listId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], WordController.prototype, "findWordsByDictionaryAndList", null);
__decorate([
    (0, common_1.Get)('words/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WordController.prototype, "findWordById", null);
__decorate([
    (0, common_1.Post)('words/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, validators_1.UpdateWordDto]),
    __metadata("design:returntype", void 0)
], WordController.prototype, "updateWord", null);
__decorate([
    (0, common_1.Post)('wordbook'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], WordController.prototype, "addToWordbook", null);
__decorate([
    (0, common_1.Get)('wordbook'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WordController.prototype, "findAllWordbook", null);
__decorate([
    (0, common_1.Delete)('wordbook/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WordController.prototype, "removeFromWordbook", null);
__decorate([
    (0, common_1.Get)('profs'),
    __param(0, (0, common_1.Query)('listName')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WordController.prototype, "getProfs", null);
__decorate([
    (0, common_1.Post)('profs'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WordController.prototype, "updateProfs", null);
__decorate([
    (0, common_1.Get)('lists'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WordController.prototype, "findAllLists", null);
exports.WordController = WordController = __decorate([
    (0, common_1.Controller)('api'),
    __metadata("design:paramtypes", [word_service_1.WordService])
], WordController);
//# sourceMappingURL=word.controller.js.map