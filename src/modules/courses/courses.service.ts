import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { Status } from '@prisma/client';

@Injectable()
export class CoursesService {
	constructor(private prisma: PrismaService){}

	async create(payload: CreateCourseDto) {
		const exists = await this.prisma.course.findFirst({
			where: {
				name: payload.name
			}
		})

		if (exists){
			throw new ConflictException("Course already exists with this name!")
		}

		await this.prisma.course.create({
			data: {
				...payload
			}
		})

		return {
			success: true,
			message: "Course created successfully!"
		}
	}

	async findAll() {
		const courses = await this.prisma.course.findMany({
			where: {
				status: Status.ACTIVE
			}
		});

		return {
			success: true,
			data: courses
		};
	}

	async findOne(id: number) {
		const course = await this.prisma.course.findUnique({
			where: { id }
		});

		if (!course){
			throw new NotFoundException("Course not found with this id!")
		}

		return {
			success: true,
			data: course
		};
	}

	async update(id: number, payload: UpdateCourseDto) {
		const course = await this.prisma.course.findUnique({
			where: { id }
		});

		if (!course){
			throw new NotFoundException("Course not found with this id!")
		}

		await this.prisma.course.update({
			where: { id },
			data: payload,
		})

		return {
			success: true,
			message: "Course updated successfully!"
		}
	}

	async remove(id: number) {
		const course = await this.prisma.course.findUnique({
			where: { id }
		});

		if (!course){
			throw new NotFoundException("Course not found with this id!")
		}

		await this.prisma.course.delete({
			where: { id }
		})

		return {
			success: true,
			message: "Course deleted successfully!"
		}
	}
}
