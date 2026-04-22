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
let DictionaryService = class DictionaryService {
    constructor(categoryRepository) {
        this.categoryRepository = categoryRepository;
    }
    async findAllCategories() {
        return this.categoryRepository.find();
    }
    async findCategoryById(id) {
        return this.categoryRepository.findOne({ where: { id } });
    }
    async findDictionariesByCategory(categoryId) {
        const category = await this.categoryRepository.findOne({ where: { id: categoryId } });
        return category?.items || [];
    }
};
exports.DictionaryService = DictionaryService;
exports.DictionaryService = DictionaryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(dictionary_category_entity_1.DictionaryCategory)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], DictionaryService);
//# sourceMappingURL=dictionary.service.js.map