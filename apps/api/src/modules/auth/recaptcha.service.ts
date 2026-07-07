import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class RecaptchaService {
  private readonly logger = new Logger(RecaptchaService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * Verifies Google reCAPTCHA v3 token.
   * Returns true if validation succeeds (or if reCAPTCHA is disabled/unconfigured).
   */
  async verifyToken(token?: string, remoteIp?: string): Promise<boolean> {
    const secretKey = this.configService.get<string>('recaptcha.secretKey');
    const minScore = this.configService.get<number>('recaptcha.minScore') ?? 0.5;
    const allowedHostnames = this.configService.get<string[]>('recaptcha.allowedHostnames') ?? [];

    // If reCAPTCHA is not configured or secret key is missing, bypass check (useful for local dev/testing)
    if (!secretKey) {
      this.logger.warn('Google reCAPTCHA secret key is not configured. Bypassing check.');
      return true;
    }

    if (!token) {
      this.logger.warn('reCAPTCHA token is missing but reCAPTCHA secret key is configured.');
      return false;
    }

    try {
      const response = await axios.post(
        'https://www.google.com/recaptcha/api/siteverify',
        new URLSearchParams({
          secret: secretKey,
          response: token,
          ...(remoteIp && { remoteip: remoteIp }),
        }).toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      const data = response.data;

      if (!data.success) {
        this.logger.error(`reCAPTCHA verification failed. Error codes: ${JSON.stringify(data['error-codes'])}`);
        return false;
      }

      // If it's reCAPTCHA v3, check the score (default min 0.5)
      if (data.score !== undefined && data.score < minScore) {
        this.logger.warn(`reCAPTCHA score too low: ${data.score} (min: ${minScore})`);
        return false;
      }

      // Verify hostname if restricted
      if (allowedHostnames.length > 0 && data.hostname) {
        const isAllowed = allowedHostnames.some(
          (host) => data.hostname.toLowerCase() === host.toLowerCase() || host === '*'
        );
        if (!isAllowed) {
          this.logger.warn(`reCAPTCHA hostname not allowed: ${data.hostname}`);
          return false;
        }
      }

      return true;
    } catch (error: any) {
      this.logger.error(`reCAPTCHA API request error: ${error.message}`);
      return false;
    }
  }
}
