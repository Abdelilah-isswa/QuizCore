import { Body, Controller, Delete, Get, HttpCode, Module, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard, AuthUser, CurrentUser, Role, Roles, RolesGuard } from '../common/auth';
import { ObjectIdPipe } from '../common/object-id.pipe';
import { UsersModule } from '../users/users.module';
import { CreateClassDto, InviteDto, RespondDto, UpdateClassDto } from './class.dto';
import { Classroom, ClassroomSchema, Invitation, InvitationSchema } from './class.schemas';
import { ClassesService } from './classes.service';

@ApiBearerAuth() @UseGuards(AuthGuard, RolesGuard) @Controller('classes')
export class ClassesController {
  constructor(private readonly service: ClassesService) {}
  @Post() @Roles(Role.TRAINER) create(@Body() dto: CreateClassDto, @CurrentUser() u: AuthUser) { return this.service.create(dto, u.id); }
  @Get() findMine(@CurrentUser() u: AuthUser) { return this.service.findMine(u); }
  @Get(':id') findOne(@Param('id', ObjectIdPipe) id: string, @CurrentUser() u: AuthUser) { return this.service.findOne(id, u); }
  @Patch(':id') @Roles(Role.TRAINER)
  update(@Param('id', ObjectIdPipe) id: string, @Body() dto: UpdateClassDto, @CurrentUser() u: AuthUser) { return this.service.update(id, dto, u); }
  @Delete(':id') @Roles(Role.TRAINER) @HttpCode(204)
  remove(@Param('id', ObjectIdPipe) id: string, @CurrentUser() u: AuthUser) { return this.service.remove(id, u); }
  @Post(':id/invitations') @Roles(Role.TRAINER)
  invite(@Param('id', ObjectIdPipe) id: string, @Body() dto: InviteDto, @CurrentUser() u: AuthUser) { return this.service.invite(id, dto.email, u); }
}

@ApiBearerAuth() @UseGuards(AuthGuard, RolesGuard) @Roles(Role.LEARNER) @Controller('invitations')
export class InvitationsController {
  constructor(private readonly service: ClassesService) {}
  @Get() mine(@CurrentUser() u: AuthUser) { return this.service.myInvitations(u.id); }
  @Patch(':id')
  respond(@Param('id', ObjectIdPipe) id: string, @Body() dto: RespondDto, @CurrentUser() u: AuthUser) { return this.service.respond(id, dto.accept, u.id); }
}

@Module({
  imports: [UsersModule, MongooseModule.forFeature([
    { name: Classroom.name, schema: ClassroomSchema },
    { name: Invitation.name, schema: InvitationSchema },
  ])],
  controllers: [ClassesController, InvitationsController],
  providers: [ClassesService],
  exports: [ClassesService],
})
export class ClassesModule {}
