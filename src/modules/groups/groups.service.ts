import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { Status } from '@prisma/client';

@Injectable()
export class GroupsService {
	constructor(private prisma: PrismaService){}

	async create(payload: CreateGroupDto) {
		const exists = await this.prisma.group.findFirst({
			where: {
				name: payload.name
			}
		})

		if (exists){
			throw new ConflictException("Group already exists with this name!")
		}

		await this.prisma.group.create({
			data: {
				...payload
			}
		})

		return {
			success: true,
			message: "Group created successfully!"
		}
	}

	async findAll() {
		const groups = await this.prisma.group.findMany({
			where: {
				status: Status.ACTIVE
			}
		});

		return {
			success: true,
			data: groups
		};
	}

	async findOne(id: number) {
		const group = await this.prisma.group.findUnique({
			where: { id }
		});

		if (!group){
			throw new NotFoundException("Group not found with this id!")
		}

		return {
			success: true,
			data: group
		};
	}

	async update(id: number, payload: UpdateGroupDto) {
		const group = await this.prisma.group.findUnique({
			where: { id }
		});

		if (!group){
			throw new NotFoundException("Group not found with this id!")
		}

		await this.prisma.group.update({
			where: { id },
			data: payload,
		})

		return {
			success: true,
			message: "Group updated successfully!"
		}
	}

	async remove(id: number) {
		const group = await this.prisma.group.findUnique({
			where: { id }
		});

		if (!group){
			throw new NotFoundException("Group not found with this id!")
		}

		await this.prisma.group.delete({
			where: { id }
		})

		return {
			success: true,
			message: "Group deleted successfully!"
		}
	}
}
