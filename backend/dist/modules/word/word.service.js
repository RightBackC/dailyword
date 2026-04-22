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
exports.WordService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const word_entity_1 = require("./word.entity");
const wordbook_entity_1 = require("./wordbook.entity");
const prof_entity_1 = require("./prof.entity");
const list_entity_1 = require("./list.entity");
let WordService = class WordService {
    constructor(wordRepository, wordbookRepository, profRepository, listRepository) {
        this.wordRepository = wordRepository;
        this.wordbookRepository = wordbookRepository;
        this.profRepository = profRepository;
        this.listRepository = listRepository;
    }
    async findAllWords() {
        return this.wordRepository.find();
    }
    async findWordsByDictionary(dictionaryId) {
        return this.wordRepository.find({ where: { dictionaryId } });
    }
    async findWordsByList(listId) {
        return this.wordRepository.find({ where: { listId } });
    }
    async findWordsByDictionaryAndList(dictionaryId, listId) {
        return this.wordRepository.find({ where: { dictionaryId, listId } });
    }
    async findWordById(id) {
        return this.wordRepository.findOne({ where: { id } });
    }
    async updateWord(id, word) {
        await this.wordRepository.update(id, word);
        return this.findWordById(id);
    }
    async findAllWordbook() {
        return this.wordbookRepository.find();
    }
    async addToWordbook(word) {
        const newWord = this.wordbookRepository.create(word);
        return this.wordbookRepository.save(newWord);
    }
    async removeFromWordbook(id) {
        await this.wordbookRepository.delete(id);
    }
    async findWordInWordbook(word, phonetic) {
        return this.wordbookRepository.findOne({ where: { word, phonetic } });
    }
    async findProfByList(listId, dictionaryId) {
        return this.profRepository.findOne({ where: { listId, dictionaryId } });
    }
    async updateProf(listId, dictionaryId, data) {
        let prof = await this.findProfByList(listId, dictionaryId);
        if (prof) {
            await this.profRepository.update(prof.id, { data });
        }
        else {
            prof = this.profRepository.create({ listId, dictionaryId, data });
            await this.profRepository.save(prof);
        }
        return prof;
    }
    async findAllLists() {
        return this.listRepository.find();
    }
};
exports.WordService = WordService;
exports.WordService = WordService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(word_entity_1.Word)),
    __param(1, (0, typeorm_1.InjectRepository)(wordbook_entity_1.Wordbook)),
    __param(2, (0, typeorm_1.InjectRepository)(prof_entity_1.Prof)),
    __param(3, (0, typeorm_1.InjectRepository)(list_entity_1.WordList)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], WordService);
//# sourceMappingURL=word.service.js.map