import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BrowserService, BrowserSession } from '../browser/browser.service';
import { ProfileService, ChromeProfile } from '../profile/profile.service';
import * as fs from 'fs';
import * as path from 'path';

export interface ScheduledTask {
  id: string;
  profileId: string;
  scheduledTime: Date;
  productUrl: string;
  checkoutUrl: string;
  selectors: {
    emailSelector: string;
    passwordSelector: string;
    loginSubmitSelector: string;
    addToCartSelector: string;
    checkoutSubmitSelector: string;
  };
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: string;
}

@Injectable()
export class SchedulerService {
  private tasks: Map<string, ScheduledTask> = new Map();
  private tasksFile = path.join(process.cwd(), 'data', 'tasks.json');
  private scheduledTimers: Map<string, NodeJS.Timeout> = new Map();

  constructor(
    private browserService: BrowserService,
    private profileService: ProfileService,
  ) {
    this.ensureDataFolder();
    this.loadTasks();
    this.restoreScheduledTasks();
  }

  private ensureDataFolder() {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  private loadTasks() {
    try {
      if (fs.existsSync(this.tasksFile)) {
        const data = fs.readFileSync(this.tasksFile, 'utf-8');
        const tasks = JSON.parse(data);
        tasks.forEach((task: ScheduledTask) => {
          this.tasks.set(task.id, task);
        });
        console.log(`✅ Loaded ${tasks.length} tasks from file`);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  }

  private restoreScheduledTasks() {
    // Restore timers for pending tasks that have scheduledTime in future
    const now = new Date();
    this.tasks.forEach((task) => {
      if (task.status === 'pending' && new Date(task.scheduledTime) > now) {
        const delay = new Date(task.scheduledTime).getTime() - now.getTime();
        this.scheduleTaskExecution(task.id, delay);
      }
    });
  }

  private saveTasks() {
    try {
      const tasks = Array.from(this.tasks.values());
      fs.writeFileSync(this.tasksFile, JSON.stringify(tasks, null, 2));
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  }

  createTask(data: Partial<ScheduledTask>): ScheduledTask {
    const task: ScheduledTask = {
      id: Math.random().toString(36).substr(2, 9),
      profileId: data.profileId || '',
      scheduledTime: data.scheduledTime || new Date(),
      productUrl: data.productUrl || '',
      checkoutUrl: data.checkoutUrl || '',
      selectors: data.selectors || {
        emailSelector: '',
        passwordSelector: '',
        loginSubmitSelector: '',
        addToCartSelector: '',
        checkoutSubmitSelector: '',
      },
      status: 'pending',
    };

    this.tasks.set(task.id, task);
    this.saveTasks();
    console.log(`📅 Task created: ${task.id}`);
    return task;
  }

  getTask(id: string): ScheduledTask | undefined {
    return this.tasks.get(id);
  }

  getAllTasks(): ScheduledTask[] {
    return Array.from(this.tasks.values());
  }

  async executeTask(taskId: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }

    try {
      task.status = 'running';
      this.saveTasks();
      console.log(`🚀 Executing task: ${taskId}`);

      const profile = this.profileService.getProfile(task.profileId);
      if (!profile || !profile.isActive) {
        throw new Error(`Profile ${task.profileId} not found or inactive`);
      }

      const session = await this.browserService.createBrowserSession(profile);

      // Navigate to product page
      await this.browserService.navigateToUrl(session, task.productUrl);
      await this.browserService.waitForElement(session, task.selectors.emailSelector);

      // Login
      await this.browserService.login(
        session,
        task.selectors.emailSelector,
        task.selectors.passwordSelector,
        task.selectors.loginSubmitSelector,
        profile.email,
        profile.password,
      );

      // Add to cart
      await this.browserService.addToCart(session, task.selectors.addToCartSelector, 1);

      // Go to checkout
      await this.browserService.goToCheckout(session, task.checkoutUrl);

      // Complete checkout
      await this.browserService.completeCheckout(session, task.selectors.checkoutSubmitSelector);

      task.status = 'completed';
      task.result = 'Order completed successfully';
      this.saveTasks();
      console.log(`✅ Task completed: ${taskId}`);

      // Keep browser open for a bit then close
      await new Promise(resolve => setTimeout(resolve, 3000));
      await this.browserService.closeBrowserSession(profile.id);
    } catch (error) {
      task.status = 'failed';
      task.result = error instanceof Error ? error.message : 'Unknown error';
      this.saveTasks();
      console.error(`❌ Task failed: ${taskId}`, error);
    }
  }

  async executeTaskAtTime(taskId: string, delay: number): Promise<void> {
    this.scheduleTaskExecution(taskId, delay);
  }

  private scheduleTaskExecution(taskId: string, delay: number): void {
    // Clear existing timer if any
    if (this.scheduledTimers.has(taskId)) {
      clearTimeout(this.scheduledTimers.get(taskId));
    }

    const timer = setTimeout(async () => {
      try {
        await this.executeTask(taskId);
      } catch (error) {
        console.error('Error executing scheduled task:', error);
      } finally {
        this.scheduledTimers.delete(taskId);
      }
    }, delay);

    this.scheduledTimers.set(taskId, timer);
    console.log(`⏰ Task ${taskId} scheduled to run in ${delay}ms`);
  }

  scheduleTaskAtTime(taskId: string, scheduledTime: Date | string): void {
    const targetTime = typeof scheduledTime === 'string' 
      ? new Date(scheduledTime) 
      : scheduledTime;
    const now = new Date();
    const delay = targetTime.getTime() - now.getTime();

    if (delay <= 0) {
      console.error(`❌ Scheduled time must be in future`);
      return;
    }

    // Update task with scheduled time
    const task = this.tasks.get(taskId);
    if (task) {
      task.scheduledTime = targetTime;
      this.saveTasks();
    }

    this.scheduleTaskExecution(taskId, delay);
  }

  getScheduledTasks(): Array<{
    id: string;
    profileId: string;
    scheduledTime: Date;
    status: string;
  }> {
    return Array.from(this.tasks.values())
      .filter(t => t.status === 'pending')
      .map(t => ({
        id: t.id,
        profileId: t.profileId,
        scheduledTime: t.scheduledTime,
        status: t.status,
      }));
  }

  cancelScheduledTask(taskId: string): boolean {
    if (this.scheduledTimers.has(taskId)) {
      clearTimeout(this.scheduledTimers.get(taskId));
      this.scheduledTimers.delete(taskId);
      console.log(`⛔ Task ${taskId} cancelled`);
      return true;
    }
    return false;
  }

  deleteTask(id: string): boolean {
    const deleted = this.tasks.delete(id);
    if (deleted) {
      this.saveTasks();
    }
    return deleted;
  }
}
