import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import {
  createClient,
  SupabaseClient,
} from '@supabase/supabase-js';

import { randomUUID } from 'node:crypto';

@Injectable()
export class StorageService {
  private readonly supabase: SupabaseClient;

  constructor(
    private readonly configService: ConfigService,
  ) {
    const supabaseUrl = this.configService.get<string>(
      'SUPABASE_URL',
    );

    const supabaseKey = this.configService.get<string>(
      'SUPABASE_SERVICE_ROLE_KEY',
    );

    if (!supabaseUrl || !supabaseKey) {
      throw new Error(
        'Supabase environment variables are missing',
      );
    }

    this.supabase = createClient(
      supabaseUrl,
      supabaseKey,
    );
  }

  // Upload file untuk bucket public, seperti gambar studio.
  async uploadFile(
    file: Express.Multer.File,
    bucket: string,
    folder: string,
  ) {
    const fileExtension = file.originalname
      .split('.')
      .pop()
      ?.toLowerCase();

    const fileName = `${randomUUID()}.${fileExtension}`;
    const filePath = `${folder}/${fileName}`;

    const { error } = await this.supabase.storage
      .from(bucket)
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new InternalServerErrorException(
        'Failed to upload file to Supabase Storage',
      );
    }

    const { data } = this.supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return {
      fileName,
      filePath,
      url: data.publicUrl,
    };
  }

  // Upload file ke bucket private, seperti bukti pembayaran.
  async uploadPrivateFile(
    file: Express.Multer.File,
    bucket: string,
    folder: string,
  ) {
    const fileExtension = file.originalname
      .split('.')
      .pop()
      ?.toLowerCase();

    const fileName = `${randomUUID()}.${fileExtension}`;
    const filePath = `${folder}/${fileName}`;

    const { error } = await this.supabase.storage
      .from(bucket)
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new InternalServerErrorException(
        'Failed to upload private file',
      );
    }

    // Simpan path, bukan public URL.
    return {
      fileName,
      filePath,
    };
  }

  // Membuat URL sementara untuk mengakses file private.
  async createSignedUrl(
    bucket: string,
    filePath: string,
  ) {
    const { data, error } = await this.supabase.storage
      .from(bucket)
      .createSignedUrl(filePath, 60 * 5);

    if (error || !data?.signedUrl) {
      throw new InternalServerErrorException(
        'Failed to create signed URL',
      );
    }

    return data.signedUrl;
  }
}