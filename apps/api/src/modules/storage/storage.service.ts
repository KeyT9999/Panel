import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class StorageService {
  constructor(private readonly configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get<string>('storage.cloudinaryCloudName'),
      api_key: this.configService.get<string>('storage.cloudinaryApiKey'),
      api_secret: this.configService.get<string>('storage.cloudinaryApiSecret'),
    });
  }

  /**
   * Uploads an uploaded Multer file to Cloudinary and returns URL/metadata.
   */
  async saveFile(file: Express.Multer.File): Promise<{
    imageUrl: string;
    fileName: string;
    mimeType: string;
    size: number;
  }> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'photoshop-ai-studio/inputs',
        },
        (error, result) => {
          if (error) {
            return reject(new InternalServerErrorException(`Lỗi upload Cloudinary: ${error.message}`));
          }
          if (!result) {
            return reject(new InternalServerErrorException('Không nhận được kết quả từ Cloudinary'));
          }
          resolve({
            imageUrl: result.secure_url,
            fileName: result.public_id,
            mimeType: file.mimetype,
            size: file.size,
          });
        }
      );
      uploadStream.end(file.buffer);
    });
  }
}

