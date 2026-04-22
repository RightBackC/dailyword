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
const validators_1 = require("../../common/dto/validators");
let LearningController = class LearningController {
    constructor(learningService) {
        this.learningService = learningService;
    }
    getProfile() {
        return this.learningService.getProfile();
    }
    updateProfile(body) {
        return this.learningService.updateProfile(body);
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
    getPunchDates() {
        return this.learningService.getPunchDates();
    }
    punch(body) {
        return this.learningService.punch(body.date);
    }
    clearPunchDates() {
        return this.learningService.clearPunchDates();
    }
    getStudyRecords() {
        return this.learningService.getStudyRecords();
    }
    getStudyRecord(wordId) {
        return this.learningService.getStudyRecordByWordId(parseInt(wordId));
    }
    upsertStudyRecord(body) {
        return this.learningService.upsertStudyRecord(body.wordId, body);
    }
    getLearnedCount() {
        return this.learningService.getLearnedCount();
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
    __param(0, (0, common_1.Body)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [validators_1.UpdateLearningProfileDto]),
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
__decorate([
    (0, common_1.Get)('punchDates'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getPunchDates", null);
__decorate([
    (0, common_1.Post)('punch'),
    __param(0, (0, common_1.Body)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [validators_1.PunchDateDto]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "punch", null);
__decorate([
    (0, common_1.Delete)('punchDates'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "clearPunchDates", null);
__decorate([
    (0, common_1.Get)('studyRecords'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getStudyRecords", null);
__decorate([
    (0, common_1.Get)('studyRecords/:wordId'),
    __param(0, (0, common_1.Param)('wordId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getStudyRecord", null);
__decorate([
    (0, common_1.Post)('studyRecords'),
    __param(0, (0, common_1.Body)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [validators_1.UpdateStudyRecordDto]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "upsertStudyRecord", null);
__decorate([
    (0, common_1.Get)('learnedCount'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getLearnedCount", null);
exports.LearningController = LearningController = __decorate([
    (0, common_1.Controller)('api'),
    __metadata("design:paramtypes", [learning_service_1.LearningService])
], LearningController);
//# sourceMappingURL=learning.controller.js.map