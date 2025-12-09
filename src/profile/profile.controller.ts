import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ProfileService, ChromeProfile } from '../profile/profile.service';

@Controller('api/profiles')
export class ProfileController {
  constructor(private profileService: ProfileService) {}

  @Post()
  create(@Body() data: Partial<ChromeProfile>): ChromeProfile {
    return this.profileService.createProfile(data);
  }

  @Get()
  findAll(): ChromeProfile[] {
    return this.profileService.getAllProfiles();
  }

  @Get(':id')
  findOne(@Param('id') id: string): ChromeProfile | undefined {
    return this.profileService.getProfile(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() data: Partial<ChromeProfile>,
  ): ChromeProfile | undefined {
    return this.profileService.updateProfile(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string): boolean {
    return this.profileService.deleteProfile(id);
  }

  @Put(':id/toggle')
  toggleStatus(@Param('id') id: string): ChromeProfile | undefined {
    return this.profileService.toggleProfileStatus(id);
  }
}
