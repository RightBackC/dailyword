import { Repository } from 'typeorm';
import { LearningProfile } from './learning-profile.entity';
import { SavedPlan } from './saved-plan.entity';
export declare class LearningService {
    private profileRepository;
    private planRepository;
    constructor(profileRepository: Repository<LearningProfile>, planRepository: Repository<SavedPlan>);
    getProfile(): Promise<LearningProfile>;
    updateProfile(profile: Partial<LearningProfile>): Promise<LearningProfile>;
    getSavedPlans(): Promise<SavedPlan[]>;
    upsertPlan(plan: Partial<SavedPlan>): Promise<SavedPlan>;
    deletePlan(id: string): Promise<void>;
}
