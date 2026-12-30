import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class WikiThrottlerGuard extends ThrottlerGuard {
  protected errorMessage =
    'คุณส่งคำขอถี่เกินกำหนด กรุณารอสักครู่แล้วลองใหม่อีกครั้ง (Rate Limit Exceeded)';
}
