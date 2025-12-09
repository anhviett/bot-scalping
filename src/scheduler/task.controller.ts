import { Controller, Get, Post, Delete, Body, Param } from '@nestjs/common';
import { SchedulerService, ScheduledTask } from '../scheduler/scheduler.service';

@Controller('api/tasks')
export class TaskController {
  constructor(private schedulerService: SchedulerService) {}

  @Post()
  create(@Body() data: Partial<ScheduledTask>): ScheduledTask {
    return this.schedulerService.createTask(data);
  }

  @Get()
  findAll(): ScheduledTask[] {
    return this.schedulerService.getAllTasks();
  }

  @Get('scheduled/list')
  getScheduled(): Array<{
    id: string;
    profileId: string;
    scheduledTime: Date;
    status: string;
  }> {
    return this.schedulerService.getScheduledTasks();
  }

  @Get(':id')
  findOne(@Param('id') id: string): ScheduledTask | undefined {
    return this.schedulerService.getTask(id);
  }

  @Post(':id/execute')
  async execute(@Param('id') id: string): Promise<{ message: string }> {
    await this.schedulerService.executeTask(id);
    return { message: `Task ${id} is being executed` };
  }

  @Post(':id/execute-at-time')
  async executeAtTime(
    @Param('id') id: string,
    @Body() data: { delay: number },
  ): Promise<{ message: string }> {
    await this.schedulerService.executeTaskAtTime(id, data.delay);
    return { message: `Task ${id} will execute in ${data.delay}ms` };
  }

  @Post(':id/schedule')
  scheduleAtTime(
    @Param('id') id: string,
    @Body() data: { scheduledTime: string | Date },
  ): { message: string; scheduledTime: Date } {
    this.schedulerService.scheduleTaskAtTime(id, data.scheduledTime);
    const task = this.schedulerService.getTask(id);
    return {
      message: `Task ${id} scheduled for ${data.scheduledTime}`,
      scheduledTime: task?.scheduledTime || new Date(),
    };
  }

  @Post(':id/cancel')
  cancelSchedule(@Param('id') id: string): { success: boolean; message: string } {
    const cancelled = this.schedulerService.cancelScheduledTask(id);
    return {
      success: cancelled,
      message: cancelled ? `Task ${id} cancelled` : `No scheduled task found for ${id}`,
    };
  }

  @Delete(':id')
  remove(@Param('id') id: string): boolean {
    return this.schedulerService.deleteTask(id);
  }
}
