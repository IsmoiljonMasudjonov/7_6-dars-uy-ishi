import { ApiProperty } from "@nestjs/swagger"
import { WeekDays } from "@prisma/client"
import { IsArray, IsEnum, IsNotEmpty, IsNumber, IsString } from "class-validator"

export class CreateGroupDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
	name: string

    @ApiProperty({ enum: WeekDays, isArray: true })
    @IsArray()
    @IsEnum(WeekDays, { each: true })
    week_days: WeekDays[]; 

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
	start_time: string

    @ApiProperty()
    @IsNumber()
    @IsNotEmpty()
	courseId: number

    @ApiProperty()
    @IsNumber()
    @IsNotEmpty()
	roomId: number

    @ApiProperty()
    @IsNumber()
    @IsNotEmpty()
	userId: number
}
