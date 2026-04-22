import { LearningService } from './learning.service';
import { UpdateLearningProfileDto, PunchDateDto, UpdateStudyRecordDto } from '../../common/dto/validators';
export declare class LearningController {
    private readonly learningService;
    constructor(learningService: LearningService);
    getProfile(): Promise<import("./learning-profile.entity").LearningProfile>;
    updateProfile(body: UpdateLearningProfileDto): Promise<import("./learning-profile.entity").LearningProfile>;
    getSavedPlans(): Promise<import("./saved-plan.entity").SavedPlan[]>;
    upsertPlan(plan: any): Promise<import("./saved-plan.entity").SavedPlan>;
    deletePlan(id: string): Promise<void>;
    getPunchDates(): Promise<import("./punch-date.entity").PunchDate[]>;
    punch(body: PunchDateDto): Promise<import("./punch-date.entity").PunchDate>;
    clearPunchDates(): Promise<void>;
    getStudyRecords(): Promise<import("./study-record.entity").StudyRecord[]>;
    getStudyRecord(wordId: string): Promise<import("./study-record.entity").StudyRecord>;
    upsertStudyRecord(body: UpdateStudyRecordDto): Promise<import("./study-record.entity").StudyRecord>;
    getLearnedCount(): Promise<number>;
}
