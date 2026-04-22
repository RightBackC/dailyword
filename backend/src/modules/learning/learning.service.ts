import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LearningProfile } from './learning-profile.entity';
import { SavedPlan } from './saved-plan.entity';
import { PunchDate } from './punch-date.entity';
import { StudyRecord } from './study-record.entity';

@Injectable()
export class LearningService {
  constructor(
    @InjectRepository(LearningProfile)
    private profileRepository: Repository<LearningProfile>,
    @InjectRepository(SavedPlan)
    private planRepository: Repository<SavedPlan>,
    @InjectRepository(PunchDate)
    private punchDateRepository: Repository<PunchDate>,
    @InjectRepository(StudyRecord)
    private studyRecordRepository: Repository<StudyRecord>,
  ) {}

  // Learning Profile
  async getProfile(): Promise<LearningProfile> {
    let profile = await this.profileRepository.findOne({ where: { id: 1 } });
    if (!profile) {
      profile = this.profileRepository.create({ id: 1 });
      await this.profileRepository.save(profile);
    }
    return profile;
  }

  async updateProfile(profile: Partial<LearningProfile>): Promise<LearningProfile> {
    await this.profileRepository.update(1, profile);
    return this.getProfile();
  }

  // Saved Plans
  async getSavedPlans(): Promise<SavedPlan[]> {
    return this.planRepository.find({ order: { lastActiveAt: 'DESC' } });
  }

  async upsertPlan(plan: Partial<SavedPlan>): Promise<SavedPlan> {
    let existing = await this.planRepository.findOne({ where: { dictionaryId: plan.dictionaryId } });
    if (existing) {
      await this.planRepository.update(existing.id, plan);
    } else {
      existing = this.planRepository.create(plan);
      await this.planRepository.save(existing);
    }
    return existing;
  }

  async deletePlan(id: string): Promise<void> {
    await this.planRepository.delete(id);
  }

  // Punch Dates
  async getPunchDates(): Promise<PunchDate[]> {
    return this.punchDateRepository.find({ order: { date: 'DESC' } });
  }

  async punch(date: string): Promise<PunchDate> {
    let existing = await this.punchDateRepository.findOne({ where: { date } });
    if (existing) {
      return existing;
    }
    const newPunch = this.punchDateRepository.create({ date });
    return this.punchDateRepository.save(newPunch);
  }

  async clearPunchDates(): Promise<void> {
    await this.punchDateRepository.clear();
  }

  // Study Records
  async getStudyRecords(): Promise<StudyRecord[]> {
    return this.studyRecordRepository.find();
  }

  async upsertStudyRecord(wordId: number, data: Partial<StudyRecord>): Promise<StudyRecord> {
    let record = await this.studyRecordRepository.findOne({ where: { wordId } });
    if (record) {
      await this.studyRecordRepository.update(record.id, data);
    } else {
      record = this.studyRecordRepository.create({ wordId, lastStudyAt: Date.now(), ...data });
      await this.studyRecordRepository.save(record);
    }
    return this.studyRecordRepository.findOne({ where: { wordId } });
  }

  async getStudyRecordByWordId(wordId: number): Promise<StudyRecord | null> {
    return this.studyRecordRepository.findOne({ where: { wordId } });
  }

  async getLearnedCount(): Promise<number> {
    return this.studyRecordRepository.count({ where: { learned: true } });
  }
}
