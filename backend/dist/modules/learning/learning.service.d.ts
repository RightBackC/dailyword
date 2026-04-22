import { Repository } from 'typeorm';
import { LearningProfile } from './learning-profile.entity';
import { SavedPlan } from './saved-plan.entity';
import { PunchDate } from './punch-date.entity';
import { StudyRecord } from './study-record.entity';
export declare class LearningService {
    private profileRepository;
    private planRepository;
    private punchDateRepository;
    private studyRecordRepository;
    constructor(profileRepository: Repository<LearningProfile>, planRepository: Repository<SavedPlan>, punchDateRepository: Repository<PunchDate>, studyRecordRepository: Repository<StudyRecord>);
    getProfile(): Promise<LearningProfile>;
    updateProfile(profile: Partial<LearningProfile>): Promise<LearningProfile>;
    getSavedPlans(): Promise<SavedPlan[]>;
    upsertPlan(plan: Partial<SavedPlan>): Promise<SavedPlan>;
    deletePlan(id: string): Promise<void>;
    getPunchDates(): Promise<PunchDate[]>;
    punch(date: string): Promise<PunchDate>;
    clearPunchDates(): Promise<void>;
    getStudyRecords(): Promise<StudyRecord[]>;
    upsertStudyRecord(wordId: number, data: Partial<StudyRecord>): Promise<StudyRecord>;
    getStudyRecordByWordId(wordId: number): Promise<StudyRecord | null>;
    getLearnedCount(): Promise<number>;
}
