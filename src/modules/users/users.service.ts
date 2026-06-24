import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import argon2 from "argon2";
import { Status } from '@prisma/client';
import { EmailSevice } from 'src/common/email/email.service';

@Injectable()
export class UsersService {
	constructor(
		private prisma: PrismaService,
		private emailService: EmailSevice
	){}

	async create(payload: CreateUserDto, filename: string) {
		const exists = await this.prisma.user.findFirst({
			where: {
				OR:[{email:payload.email}, {contact: payload.contact}]
			}
		})

		if (exists){
			throw new ConflictException("User already exists with this phone number or email!")
		}
		
		const hash = await argon2.hash(payload.password)

		await this.prisma.user.create({
			data: {
				...payload,
				password: hash,
				photo: filename ?? "null"
			}
		})

		this.emailService.sendEmail(payload.email, payload.contact, payload.password)

		return {
			success: true,
			message: "User created successfully!"
		}
	}

	async findAll() {
		const users = await this.prisma.user.findMany({
			where: {
				status: Status.ACTIVE
			},
			select: {
				id: true,
				fullname: true,
				email: true,
				contact: true,
				address: true,
				photo: true, 
				created_at: true
			}
		});

		return {
			success: true,
			data: users
		};
	}

	async findOne(id: number) {
		const user = await this.prisma.user.findUnique({
			where: { id },
			select: {
				id: true,
				fullname: true,
				email: true,
				contact: true,
				address: true,
				photo: true, 
				created_at: true
			}
		});

		if (!user){
			throw new NotFoundException("User not found with this id!")
		}

		return {
			success: true,
			data: user
		};
	}

	async update(id: number, payload: UpdateUserDto) {
		const user = await this.prisma.user.findUnique({
			where: { id }
		});

		if (!user){
			throw new NotFoundException("User not found with this id!")
		}

		await this.prisma.user.update({
			where: { id },
			data: payload,
		})

		return {
			success: true,
			message: "User updated successfully!"
		}
	}

	async remove(id: number) {
		const user = await this.prisma.user.findUnique({
			where: { id }
		});

		if (!user){
			throw new NotFoundException("User not found with this id!")
		}

		await this.prisma.user.delete({
			where: { id }
		})

		return {
			success: true,
			message: "User deleted successfully!"
		}
	}
}
