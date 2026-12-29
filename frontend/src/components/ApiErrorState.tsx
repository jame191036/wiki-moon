import { AlertTriangle, Terminal } from 'lucide-react';

interface ApiErrorStateProps {
  message?: string;
}

export function ApiErrorState({ message }: ApiErrorStateProps) {
  return (
    <div className="max-w-2xl mx-auto my-12 px-4">
      <div className="almanac-card-deep p-6 space-y-4">
        <div className="flex items-center gap-3 text-[#8f4f05]">
          <div className="w-10 h-10 rounded-xl bg-[#fef2cf] border-2 border-[#5c3d22] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-[#3b2614]">
            ยังไม่สามารถเชื่อมต่อกับ NestJS Backend API ได้
          </h2>
        </div>
        <p className="text-sm text-[#6b4c30] leading-relaxed">
          {message ||
            'กรุณาตรวจสอบว่าตั้งค่า DATABASE_URL ใน backend/.env เรียบร้อยแล้ว และรัน NestJS Backend + Seed ข้อมูลก่อนเข้าชมครับ'}
        </p>
        <div className="rounded-xl bg-[#3b2614] text-[#fff8eb] p-4 text-xs font-mono space-y-1.5 overflow-x-auto border-2 border-[#25160a]">
          <div className="flex items-center gap-1.5 text-[#f5c451] mb-1">
            <Terminal className="w-3.5 h-3.5" />
            <span>คำสั่งเริ่มต้นใช้งาน</span>
          </div>
          <div>1. ใส่ Supabase DATABASE_URL ใน backend/.env</div>
          <div>2. npm.cmd run seed</div>
          <div>3. npm.cmd run dev:backend</div>
        </div>
      </div>
    </div>
  );
}
