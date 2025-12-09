import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

export interface ChromeProfile {
  id: string;
  name: string;
  email: string;
  password: string;
  proxy?: string;
  proxyUsername?: string;
  proxyPassword?: string;
  userAgent?: string;
  createdAt: Date;
  isActive: boolean;
}

@Injectable()
export class ProfileService {
  private profilesFile = path.join(process.cwd(), 'data', 'profiles.json');
  private profiles: Map<string, ChromeProfile> = new Map();

  constructor() {
    this.ensureDataFolder();
    this.loadProfiles();
  }

  private ensureDataFolder() {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  private loadProfiles() {
    try {
      if (fs.existsSync(this.profilesFile)) {
        const data = fs.readFileSync(this.profilesFile, 'utf-8');
        const profiles = JSON.parse(data);
        profiles.forEach((profile: ChromeProfile) => {
          this.profiles.set(profile.id, profile);
        });
      }
    } catch (error) {
      console.error('Error loading profiles:', error);
    }
  }

  private saveProfiles() {
    const profiles = Array.from(this.profiles.values());
    fs.writeFileSync(this.profilesFile, JSON.stringify(profiles, null, 2));
  }

  createProfile(data: Partial<ChromeProfile>): ChromeProfile {
    const profile: ChromeProfile = {
      id: uuidv4(),
      name: data.name || '',
      email: data.email || '',
      password: data.password || '',
      proxy: data.proxy,
      proxyUsername: data.proxyUsername,
      proxyPassword: data.proxyPassword,
      userAgent: data.userAgent,
      createdAt: new Date(),
      isActive: true,
    };

    this.profiles.set(profile.id, profile);
    this.saveProfiles();
    return profile;
  }

  getProfile(id: string): ChromeProfile | undefined {
    return this.profiles.get(id);
  }

  getAllProfiles(): ChromeProfile[] {
    return Array.from(this.profiles.values());
  }

  updateProfile(id: string, data: Partial<ChromeProfile>): ChromeProfile | undefined {
    const profile = this.profiles.get(id);
    if (!profile) return undefined;

    Object.assign(profile, data);
    this.profiles.set(id, profile);
    this.saveProfiles();
    return profile;
  }

  deleteProfile(id: string): boolean {
    const deleted = this.profiles.delete(id);
    if (deleted) {
      this.saveProfiles();
    }
    return deleted;
  }

  toggleProfileStatus(id: string): ChromeProfile | undefined {
    const profile = this.profiles.get(id);
    if (!profile) return undefined;

    profile.isActive = !profile.isActive;
    this.profiles.set(id, profile);
    this.saveProfiles();
    return profile;
  }
}
