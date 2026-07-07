import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateJobDto {
  @IsEnum(['edit-image', 'generate-image', 'upscale', 'remove-background', 'batch'], {
    message: 'Loại tác vụ không hợp lệ',
  })
  @IsNotEmpty({ message: 'Loại tác vụ không được để trống' })
  type!: 'edit-image' | 'generate-image' | 'upscale' | 'remove-background' | 'batch';

  @IsString({ message: 'Model phải là chuỗi' })
  @IsNotEmpty({ message: 'Model không được để trống' })
  model!: string;

  @IsString({ message: 'Prompt phải là chuỗi' })
  @IsNotEmpty({ message: 'Prompt không được để trống' })
  prompt!: string;

  @IsString({ message: 'URL ảnh đầu vào phải là chuỗi' })
  @IsOptional()
  inputImageUrl?: string;
}
