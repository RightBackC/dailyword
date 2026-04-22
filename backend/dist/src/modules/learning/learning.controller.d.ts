import { LearningService } from './learning.service';
export declare class LearningController {
    private readonly learningService;
    constructor(learningService: LearningService);
    getProfile(): Promise<import("./learning-profile.entity").LearningProfile>;
    updateProfile(profile: any): Promise<import("./learning-profile.entity").LearningProfile>;
    getSavedPlans(): Promise<import("./saved-plan.entity").SavedPlan[]>;
    upsertPlan(plan: any): Promise<import("./saved-plan.entity").SavedPlan>;
    deletePlan(id: string): Promise<void>;
}
