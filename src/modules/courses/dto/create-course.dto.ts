import { ApiProperty } from "@nestjs/swagger"
import { Decimal } from "@prisma/client/runtime/client"
import { IsDecimal, IsNotEmpty, IsNumber, IsString } from "class-validator"

export class CreateCourseDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    name: string

    @ApiProperty()
    @IsDecimal()
    @IsNotEmpty()
	price: Decimal

    @ApiProperty()
    @IsNumber()
    @IsNotEmpty()
	duration_month: number

    @ApiProperty()
    @IsNumber()
    @IsNotEmpty()
	duration_hours: number
}
