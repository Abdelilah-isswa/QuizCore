import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthUser, Role } from '../common/auth';
import { User } from '../users/user.schema';
import { CreateClassDto, UpdateClassDto } from './class.dto';
import { Classroom, Invitation } from './class.schemas';

@Injectable()
export class ClassesService {
  constructor(
    @InjectModel(Classroom.name) private readonly classes: Model<Classroom>,
    @InjectModel(Invitation.name) private readonly invitations: Model<Invitation>,
    @InjectModel(User.name) private readonly users: Model<User>,
  ) {}

  create(dto: CreateClassDto, trainerId: string) { return this.classes.create({ ...dto, trainerId }); }

  findMine(user: AuthUser) {
    if (user.role === Role.TRAINER) return this.classes.find({ trainerId: user.id });
    return this.classes.find({ learnerIds: user.id }).select('-learnerIds');
  }

  /** Returns the class only if the user owns it (trainer) or is enrolled (learner). */
  async assertAccess(classId: string, user: AuthUser) {
    const found = await this.classes.findById(classId);
    if (!found) throw new NotFoundException('Class not found');
    const allowed = user.role === Role.TRAINER
      ? found.trainerId.equals(user.id)
      : found.learnerIds.some((id) => id.equals(user.id));
    if (!allowed) throw new ForbiddenException();
    return found;
  }

  async findOne(id: string, user: AuthUser) {
    const found = await this.assertAccess(id, user);
    if (user.role === Role.LEARNER) found.set('learnerIds', undefined);
    return found;
  }

  async update(id: string, dto: UpdateClassDto, user: AuthUser) {
    const found = await this.assertAccess(id, user);
    found.set(dto);
    return found.save();
  }

  async remove(id: string, user: AuthUser) {
    const found = await this.assertAccess(id, user);
    await this.invitations.deleteMany({ classId: id });
    await found.deleteOne();
  }

  async invite(classId: string, email: string, user: AuthUser) {
    await this.assertAccess(classId, user);
    const learner = await this.users.findOne({ email: email.toLowerCase(), role: Role.LEARNER });
    if (!learner) throw new NotFoundException('Learner not found');
    const existing = await this.invitations.findOne({ classId, learnerId: learner.id });
    if (existing) {
      if (existing.status !== 'refused') throw new ConflictException('Already invited or enrolled');
      existing.status = 'pending';
      return existing.save();
    }
    try {
      return await this.invitations.create({ classId, learnerId: learner.id });
    } catch (error: any) {
      if (error.code === 11000) throw new ConflictException('Already invited');
      throw error;
    }
  }

  myInvitations(learnerId: string) {
    return this.invitations.find({ learnerId }).populate('classId', 'name description');
  }

  async respond(id: string, accept: boolean, learnerId: string) {
    const invitation = await this.invitations.findOneAndUpdate(
      { _id: id, learnerId, status: 'pending' },
      { status: accept ? 'accepted' : 'refused' },
      { new: true },
    );
    if (!invitation) throw new NotFoundException('Pending invitation not found');
    if (accept) await this.classes.updateOne({ _id: invitation.classId }, { $addToSet: { learnerIds: learnerId } });
    return invitation;
  }
}
