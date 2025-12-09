import { Injectable } from '@nestjs/common';
import { chromium, firefox, webkit, Browser, Page } from 'playwright';
import { ChromeProfile } from '../profile/profile.service';

export interface BrowserSession {
  profileId: string;
  browser: Browser | null;
  page: Page | null;
  isRunning: boolean;
}

@Injectable()
export class BrowserService {
  private sessions: Map<string, BrowserSession> = new Map();

  async createBrowserSession(profile: ChromeProfile): Promise<BrowserSession> {
    try {
      const launchArgs: string[] = [
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-background-networking',
        '--disable-client-side-phishing-detection',
        '--disable-component-update',
        '--disable-default-apps',
        '--disable-extensions',
        '--disable-sync',
      ];

      let browser: Browser;

      // Launch browser with proxy support
      if (profile.proxy) {
        const proxyUrl = new URL(profile.proxy);
        browser = await chromium.launch({
          headless: false,
          args: launchArgs,
          proxy: {
            server: profile.proxy,
            username: profile.proxyUsername,
            password: profile.proxyPassword,
          },
        });
      } else {
        browser = await chromium.launch({
          headless: false,
          args: launchArgs,
        });
      }

      const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
        userAgent: profile.userAgent,
        locale: 'en-US',
        timezoneId: 'America/New_York',
      });

      // Add stealth scripts
      await context.addInitScript(`
        navigator.webdriver = false;
        navigator.plugins = [1, 2, 3, 4, 5];
        navigator.languages = ['en-US', 'en'];
      `);

      const page = await context.newPage();

      const session: BrowserSession = {
        profileId: profile.id,
        browser,
        page,
        isRunning: true,
      };

      this.sessions.set(profile.id, session);
      console.log(`✅ Browser session created for profile: ${profile.name}`);

      return session;
    } catch (error) {
      console.error(`Error creating browser session:`, error);
      throw error;
    }
  }

  async closeBrowserSession(profileId: string): Promise<void> {
    const session = this.sessions.get(profileId);
    if (session && session.browser) {
      await session.browser.close();
      session.isRunning = false;
      console.log(`✅ Browser session closed for profile: ${profileId}`);
    }
    this.sessions.delete(profileId);
  }

  getSession(profileId: string): BrowserSession | undefined {
    return this.sessions.get(profileId);
  }

  async navigateToUrl(session: BrowserSession, url: string): Promise<void> {
    if (!session.page) throw new Error('Page not initialized');
    await session.page.goto(url, { waitUntil: 'networkidle' });
  }

  async login(
    session: BrowserSession,
    emailSelector: string,
    passwordSelector: string,
    submitSelector: string,
    email: string,
    password: string
  ): Promise<void> {
    if (!session.page) throw new Error('Page not initialized');

    // Fill email
    await session.page.click(emailSelector);
    await session.page.type(emailSelector, email, { delay: 30 });

    // Fill password
    await session.page.click(passwordSelector);
    await session.page.type(passwordSelector, password, { delay: 30 });

    // Submit
    await session.page.click(submitSelector);
    await session.page.waitForNavigation({ waitUntil: 'networkidle' });

    console.log(`✅ Logged in with ${email}`);
  }

  async addToCart(
    session: BrowserSession,
    addToCartSelector: string,
    quantity: number = 1
  ): Promise<void> {
    if (!session.page) throw new Error('Page not initialized');

    for (let i = 0; i < quantity; i++) {
      await session.page.click(addToCartSelector);
      await session.page.waitForTimeout(300);
    }

    console.log(`✅ Added ${quantity} item(s) to cart`);
  }

  async goToCheckout(
    session: BrowserSession,
    checkoutUrl: string
  ): Promise<void> {
    if (!session.page) throw new Error('Page not initialized');
    await session.page.goto(checkoutUrl, { waitUntil: 'networkidle' });
    console.log(`✅ Navigated to checkout`);
  }

  async completeCheckout(
    session: BrowserSession,
    submitCheckoutSelector: string
  ): Promise<void> {
    if (!session.page) throw new Error('Page not initialized');
    await session.page.click(submitCheckoutSelector);
    await session.page.waitForNavigation({ waitUntil: 'networkidle' });
    console.log(`✅ Checkout completed`);
  }

  async waitForElement(
    session: BrowserSession,
    selector: string,
    timeout: number = 30000
  ): Promise<void> {
    if (!session.page) throw new Error('Page not initialized');
    await session.page.waitForSelector(selector, { timeout });
  }

  async executeScript(session: BrowserSession, script: string): Promise<any> {
    if (!session.page) throw new Error('Page not initialized');
    return await session.page.evaluate(script);
  }

  async takeScreenshot(
    session: BrowserSession,
    filePath: string
  ): Promise<void> {
    if (!session.page) throw new Error('Page not initialized');
    await session.page.screenshot({ path: filePath });
  }

  async waitForTimeout(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
