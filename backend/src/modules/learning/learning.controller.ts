import { Controller, Get, Post, Put, Delete, Body, Param, ValidationPipe } from '@nestjs/common';
import { LearningService } from './learning.service';
import { UpdateLearningProfileDto, PunchDateDto, UpdateStudyRecordDto } from '../../common/dto/validators';

@Controller('api')
export class LearningController {
  constructor(private readonly learningService: LearningService) {}

  // Learning Profile
  @Get('learningProfile')
  getProfile() {
    return this.learningService.getProfile();
  }

  @Put('learningProfile')
  updateProfile(@Body(ValidationPipe) body: UpdateLearningProfileDto) {
    return this.learningService.updateProfile(body);
  }

  // Saved Plans
  @Get('savedPlans')
  getSavedPlans() {
    return this.learningService.getSavedPlans();
  }

  @Post('savedPlans')
  upsertPlan(@Body() plan: any) {
    return this.learningService.upsertPlan(plan);
  }

  @Delete('savedPlans/:id')
  deletePlan(@Param('id') id: string) {
    return this.learningService.deletePlan(id);
  }

  // Punch Dates
  @Get('punchDates')
  getPunchDates() {
    return this.learningService.getPunchDates();
  }

  @Post('punch')
  punch(@Body(ValidationPipe) body: PunchDateDto) {
    return this.learningService.punch(body.date);
  }

  @Delete('punchDates')
  clearPunchDates() {
    return this.learningService.clearPunchDates();
  }

  // Study Records
  @Get('studyRecords')
  getStudyRecords() {
    return this.learningService.getStudyRecords();
  }

  @Get('studyRecords/:wordId')
  getStudyRecord(@Param('wordId') wordId: string) {
    return this.learningService.getStudyRecordByWordId(parseInt(wordId));
  }

  @Post('studyRecords')
  upsertStudyRecord(@Body(ValidationPipe) body: UpdateStudyRecordDto) {
    return this.learningService.upsertStudyRecord(body.wordId, body);
  }

  @Get('learnedCount')
  getLearnedCount() {
    return this.learningService.getLearnedCount();
  }
}
