import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProfileService } from './profile/profile.service';
import { ProfileController } from './profile/profile.controller';
import { BrowserService } from './browser/browser.service';
import { SchedulerService } from './scheduler/scheduler.service';
import { TaskController } from './scheduler/task.controller';

@Module({
  imports: [ScheduleModule.forRoot()],
  controllers: [AppController, ProfileController, TaskController],
  providers: [AppService, ProfileService, BrowserService, SchedulerService],
})
export class AppModule {}
