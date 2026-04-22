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
exports.LearningService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const learning_profile_entity_1 = require("./learning-profile.entity");
const saved_plan_entity_1 = require("./saved-plan.entity");
let LearningService = class LearningService {
    constructor(profileRepository, planRepository) {
        this.profileRepository = profileRepository;
        this.planRepository = planRepository;
    }
    async getProfile() {
        let profile = await this.profileRepository.findOne({ where: { id: 1 } });
        if (!profile) {
            profile = this.profileRepository.create({ id: 1 });
            await this.profileRepository.save(profile);
        }
        return profile;
    }
    async updateProfile(profile) {
        await this.profileRepository.update(1, profile);
        return this.getProfile();
    }
    async getSavedPlans() {
        return this.planRepository.find({ order: { lastActiveAt: 'DESC' } });
    }
    async upsertPlan(plan) {
        let existing = await this.planRepository.findOne({ where: { dictionaryId: plan.dictionaryId } });
        if (existing) {
            await this.planRepository.update(existing.id, plan);
        }
        else {
            existing = this.planRepository.create(plan);
            await this.planRepository.save(existing);
        }
        return existing;
    }
    async deletePlan(id) {
        await this.planRepository.delete(id);
    }
};
exports.LearningService = LearningService;
exports.LearningService = LearningService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(learning_profile_entity_1.LearningProfile)),
    __param(1, (0, typeorm_1.InjectRepository)(saved_plan_entity_1.SavedPlan)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], LearningService);
//# sourceMappingURL=learning.service.js.map