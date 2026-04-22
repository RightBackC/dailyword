import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LearningProfile } from './learning-profile.entity';
import { SavedPlan } from './saved-plan.entity';
import { PunchDate } from './punch-date.entity';
import { StudyRecord } from './study-record.entity';
import { LearningService } from './learning.service';
import { LearningController } from './learning.controller';

@Module({
  imports: [TypeOrmModule.forFeature([LearningProfile, SavedPlan, PunchDate, StudyRecord])],
  controllers: [LearningController],
  providers: [LearningService],
  exports: [LearningService],
})
export class LearningModule {}
