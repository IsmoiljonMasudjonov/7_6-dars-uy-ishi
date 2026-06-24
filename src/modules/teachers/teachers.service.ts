import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import argon2 from "argon2";
import { Status } from '@prisma/client';
import { EmailSevice } from 'src/common/email/email.service';

@Injectable()
export class TeachersService {
	constructor(
		private prisma: PrismaService,
		private emailService: EmailSevice
	){}

	async create(payload: CreateTeacherDto, filename: string) {
		const exists = await this.prisma.teacher.findFirst({
			where: {
				OR:[{email:payload.email}, {contact: payload.contact}]
			}
		})

		if (exists){
			throw new ConflictException("Teacher already exists with this phone number or email!")
		}
		
		const hash = await argon2.hash(payload.password)

		await this.prisma.teacher.create({
			data: {
				...payload,
				password: hash,
				photo: filename ?? "null"
			}
		})

		this.emailService.sendEmail(payload.email, payload.contact, payload.password)

		return {
			success: true,
			message: "Teacher created successfully!"
		}
	}

	async findAll() {
		const teachers = await this.prisma.teacher.findMany({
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
			data: teachers
		};
	}

	async findOne(id: number) {
		const teacher = await this.prisma.teacher.findUnique({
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

		if (!teacher){
			throw new NotFoundException("Teacher not found with this id!")
		}

		return {
			success: true,
			data: teacher
		};
	}

	async update(id: number, payload: UpdateTeacherDto) {
		const teacher = await this.prisma.teacher.findUnique({
			where: { id }
		});

		if (!teacher){
			throw new NotFoundException("Teacher not found with this id!")
		}

		await this.prisma.teacher.update({
			where: { id },
			data: payload,
		})

		return {
			success: true,
			message: "Teacher updated successfully!"
		}
	}

	async remove(id: number) {
		const teacher = await this.prisma.teacher.findUnique({
			where: { id }
		});

		if (!teacher){
			throw new NotFoundException("Teacher not found with this id!")
		}

		await this.prisma.teacher.delete({
			where: { id }
		})

		return {
			success: true,
			message: "Teacher deleted successfully!"
		}
	}
}
