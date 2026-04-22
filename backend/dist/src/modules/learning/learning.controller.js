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
exports.LearningController = void 0;
const common_1 = require("@nestjs/common");
const learning_service_1 = require("./learning.service");
let LearningController = class LearningController {
    constructor(learningService) {
        this.learningService = learningService;
    }
    getProfile() {
        return this.learningService.getProfile();
    }
    updateProfile(profile) {
        return this.learningService.updateProfile(profile);
    }
    getSavedPlans() {
        return this.learningService.getSavedPlans();
    }
    upsertPlan(plan) {
        return this.learningService.upsertPlan(plan);
    }
    deletePlan(id) {
        return this.learningService.deletePlan(id);
    }
};
exports.LearningController = LearningController;
__decorate([
    (0, common_1.Get)('learningProfile'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Put)('learningProfile'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "updateProfile", null);
__decorate([
    (0, common_1.Get)('savedPlans'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getSavedPlans", null);
__decorate([
    (0, common_1.Post)('savedPlans'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "upsertPlan", null);
__decorate([
    (0, common_1.Delete)('savedPlans/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "deletePlan", null);
exports.LearningController = LearningController = __decorate([
    (0, common_1.Controller)('api'),
    __metadata("design:paramtypes", [learning_service_1.LearningService])
], LearningController);
//# sourceMappingURL=learning.controller.js.map