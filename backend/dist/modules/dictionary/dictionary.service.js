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
exports.DictionaryService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const dictionary_category_entity_1 = require("./dictionary-category.entity");
const dictionary_entity_1 = require("./dictionary.entity");
let DictionaryService = class DictionaryService {
    constructor(categoryRepository, dictionaryRepository) {
        this.categoryRepository = categoryRepository;
        this.dictionaryRepository = dictionaryRepository;
    }
    async findAllCategories() {
        return this.categoryRepository.find();
    }
    async findAll() {
        const dictionaries = await this.dictionaryRepository.find();
        return dictionaries.map(d => ({
            id: d.code,
            name: d.name,
            totalWords: d.totalWords,
            categoryId: d.categoryId
        }));
    }
    async findCategoryById(id) {
        return this.categoryRepository.findOne({ where: { id } });
    }
    async findDictionariesByCategory(categoryId) {
        const dictionaries = await this.dictionaryRepository.find({ where: { categoryId } });
        return dictionaries.map(d => ({
            id: d.code,
            name: d.name,
            totalWords: d.totalWords,
            categoryId: d.categoryId
        }));
    }
    async findDictionaryByCode(code) {
        return this.dictionaryRepository.findOne({ where: { code } });
    }
    async findDictionaryById(id) {
        return this.dictionaryRepository.findOne({ where: { id } });
    }
};
exports.DictionaryService = DictionaryService;
exports.DictionaryService = DictionaryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(dictionary_category_entity_1.DictionaryCategory)),
    __param(1, (0, typeorm_1.InjectRepository)(dictionary_entity_1.Dictionary)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], DictionaryService);
//# sourceMappingURL=dictionary.service.js.map