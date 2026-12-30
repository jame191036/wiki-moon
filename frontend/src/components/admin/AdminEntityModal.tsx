'use client';

import { useState } from 'react';
import { AlertCircle, Loader2, Save, X } from 'lucide-react';
import type {
  Game,
  GameLocation,
  Guide,
  GuideCategory,
  Item,
  ItemCategory,
  LocationCategory,
  Npc,
  NpcRole,
  Quest,
  QuestType,
  Recipe,
  Season,
} from '@/types/wiki';
import {
  ITEM_CATEGORY_LABELS,
  LOCATION_CATEGORY_LABELS,
  NPC_ROLE_LABELS,
  QUEST_TYPE_LABELS,
  SEASON_LABELS,
} from '@/lib/labels';
import { AdminImageUploadField } from '@/components/admin/AdminImageUploadField';

export type EditableEntityKind =
  | 'games'
  | 'guides'
  | 'items'
  | 'npcs'
  | 'quests'
  | 'locations'
  | 'recipes';

const GUIDE_CATEGORY_LABELS: Record<GuideCategory, string> = {
  GETTING_STARTED: 'เริ่มเกมส์',
  FARMING: 'การปลูกผัก',
  LIVESTOCK: 'การเลี้ยงสัตว์',
  RECIPES: 'ตำราอาหาร',
  LOCATIONS: 'สถานที่ต่างๆ',
  VILLAGERS: 'สังคมชาวเมือง',
  FARM_MANAGEMENT: 'บริหารจัดการฟาร์ม',
  ITEMS_AND_TOOLS: 'สิ่งของและอุปกรณ์',
  EVENTS: 'เหตุการณ์ในเกม',
  FESTIVALS: 'วันสำคัญและเทศกาล',
  ROMANCE: 'วิธีจีบสาว',
  CHEATS_AND_TIPS: 'สูตรและเทคนิคลับ',
};

const ENTITY_TITLES: Record<EditableEntityKind, string> = {
  games: 'เกม',
  guides: 'บทสรุปหลัก',
  items: 'ไอเทม',
  npcs: 'ตัวละคร NPC',
  quests: 'เควสต์ / เทศกาล / อีเวนต์',
  locations: 'สถานที่เปิด-ปิด',
  recipes: 'สูตรอาหาร',
};

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseOptionalInt(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const num = Number(trimmed);
  return Number.isFinite(num) ? Math.trunc(num) : undefined;
}

function parseLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

interface AdminEntityModalProps {
  kind: EditableEntityKind;
  gameId: string;
  initialRecord: Record<string, unknown> | null;
  onClose: () => void;
  onSave: (payload: Record<string, unknown>, id?: string) => Promise<void>;
}

export function AdminEntityModal({
  kind,
  gameId,
  initialRecord,
  onClose,
  onSave,
}: AdminEntityModalProps) {
  const isEdit = Boolean(initialRecord?.id);
  const recordId = isEdit ? String(initialRecord?.id) : undefined;

  const [form, setForm] = useState<Record<string, string | boolean>>(() =>
    buildInitialForm(kind, initialRecord),
  );
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setField(key: string, value: string | boolean) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (
        !slugTouched &&
        typeof value === 'string' &&
        (key === 'titleEn' || key === 'nameEn' || (kind === 'guides' && key === 'title'))
      ) {
        const auto = toSlug(value);
        if (auto) next.slug = auto;
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = buildPayload(kind, gameId, form, isEdit);
      await onSave(payload, recordId);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'บันทึกข้อมูลไม่สำเร็จ');
      setSaving(false);
    }
  }

  const str = (key: string) => String(form[key] ?? '');
  const bool = (key: string) => Boolean(form[key]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2b1a0c]/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-[#fffaf0] border-[3px] border-[#4c2e16] rounded-2xl overflow-hidden text-[#3b2614]"
        style={{ boxShadow: '6px 6px 0px #4c2e16' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#efe2ca] border-b-2 border-[#5c3d22] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#3b2614]">
              {isEdit ? `แก้ไข${ENTITY_TITLES[kind]}` : `เพิ่ม${ENTITY_TITLES[kind]}ใหม่`}
            </h2>
            <p className="text-xs text-[#765638]">
              ข้อมูลจะถูกตรวจสอบผ่าน DTO และบันทึกลง Supabase PostgreSQL ทันที
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#fffaf0] border border-[#bfa27a] text-[#5c3d22] hover:border-[#5c3d22] cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="rounded-xl bg-[#fbe1e1] border-2 border-[#e09393] px-3.5 py-2.5 flex items-start gap-2 text-xs font-semibold text-[#8e1b1b]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* GAMES FORM */}
          {kind === 'games' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField label="ชื่อเกม (อังกฤษ) *" required value={str('titleEn')} onChange={(v) => setField('titleEn', v)} placeholder="Harvest Moon: Back to Nature" />
                <TextField label="ชื่อเกม (ไทย) *" required value={str('titleTh')} onChange={(v) => setField('titleTh', v)} placeholder="ฮาร์เวสต์มูน ภาค Back to Nature" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <TextField
                  label="Slug (URL) *"
                  required
                  value={str('slug')}
                  onChange={(v) => {
                    setSlugTouched(true);
                    setField('slug', v);
                  }}
                  placeholder="harvest-moon-btn"
                />
                <TextField label="เครื่องเกม (Platform) *" required value={str('platform')} onChange={(v) => setField('platform', v)} placeholder="PlayStation 1" />
                <TextField label="ปีที่วางจำหน่าย" type="number" value={str('releaseYear')} onChange={(v) => setField('releaseYear', v)} placeholder="1999" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField label="แนวเกม (Genre)" value={str('genre')} onChange={(v) => setField('genre', v)} placeholder="Farming Simulation / RPG" />
                <TextField label="สีธีม (Hex Color)" value={str('accentColor')} onChange={(v) => setField('accentColor', v)} placeholder="#4e8d32" />
              </div>
              <TextAreaField label="คำอธิบายเกม *" required rows={3} value={str('description')} onChange={(v) => setField('description', v)} />
              <AdminImageUploadField label="รูปปกเกม (Cover Image)" folder="games" value={str('coverImage')} onChange={(v) => setField('coverImage', v)} />
              <AdminImageUploadField label="รูปแบนเนอร์หัวเรื่อง (Banner Image)" folder="games" value={str('bannerImage')} onChange={(v) => setField('bannerImage', v)} />
              <CheckboxField label="เผยแพร่บนหน้าเว็บ (Published)" checked={bool('isPublished')} onChange={(v) => setField('isPublished', v)} />
            </div>
          )}

          {/* GUIDES FORM */}
          {kind === 'guides' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField label="หัวข้อบทสรุป *" required value={str('title')} onChange={(v) => setField('title', v)} placeholder="การปลูกผักเบื้องต้น" />
                <TextField
                  label="Slug (URL) *"
                  required
                  value={str('slug')}
                  onChange={(v) => {
                    setSlugTouched(true);
                    setField('slug', v);
                  }}
                  placeholder="farming-basics"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <SelectField
                  label="หมวดหมู่ *"
                  value={str('category')}
                  onChange={(v) => setField('category', v)}
                  options={Object.entries(GUIDE_CATEGORY_LABELS).map(([k, l]) => ({
                    value: k,
                    label: l,
                  }))}
                />
                <TextField label="ลำดับการแสดง (Sort Order)" type="number" value={str('sortOrder')} onChange={(v) => setField('sortOrder', v)} />
                <TextField label="ลิงก์หน้าตาราง (เช่น items, npcs)" value={str('linkedRoute')} onChange={(v) => setField('linkedRoute', v)} placeholder="items" />
              </div>
              <TextField label="สรุปสั้นๆ (Summary) *" required value={str('summary')} onChange={(v) => setField('summary', v)} />
              <TextAreaField label="เนื้อหาบทสรุป (รองรับ Markdown) *" required rows={10} value={str('content')} onChange={(v) => setField('content', v)} />
              <CheckboxField label="เผยแพร่บทสรุปนี้ (Published)" checked={bool('isPublished')} onChange={(v) => setField('isPublished', v)} />
            </div>
          )}

          {/* ITEMS FORM */}
          {kind === 'items' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField label="ชื่อไอเทม (ไทย) *" required value={str('nameTh')} onChange={(v) => setField('nameTh', v)} placeholder="หัวไชเท้า" />
                <TextField label="ชื่อไอเทม (อังกฤษ) *" required value={str('nameEn')} onChange={(v) => setField('nameEn', v)} placeholder="Turnip" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <TextField
                  label="Slug *"
                  required
                  value={str('slug')}
                  onChange={(v) => {
                    setSlugTouched(true);
                    setField('slug', v);
                  }}
                />
                <SelectField
                  label="หมวดหมู่ *"
                  value={str('category')}
                  onChange={(v) => setField('category', v)}
                  options={Object.entries(ITEM_CATEGORY_LABELS).map(([k, l]) => ({
                    value: k,
                    label: l,
                  }))}
                />
                <SelectField
                  label="ฤดูกาล *"
                  value={str('season')}
                  onChange={(v) => setField('season', v)}
                  options={Object.entries(SEASON_LABELS).map(([k, v]) => ({
                    value: k,
                    label: `${v.th} (${v.en})`,
                  }))}
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <TextField label="ราคาซื้อ (G)" type="number" value={str('buyPrice')} onChange={(v) => setField('buyPrice', v)} placeholder="200" />
                <TextField label="ราคาขาย (G)" type="number" value={str('sellPrice')} onChange={(v) => setField('sellPrice', v)} placeholder="60" />
                <TextField label="โต (วัน)" type="number" value={str('growthDays')} onChange={(v) => setField('growthDays', v)} placeholder="4" />
                <TextField label="เก็บซ้ำทุก (วัน)" type="number" value={str('regrowDays')} onChange={(v) => setField('regrowDays', v)} placeholder="3" />
              </div>
              <TextField label="วิธีได้รับ *" required value={str('obtainMethod')} onChange={(v) => setField('obtainMethod', v)} />
              <TextAreaField label="รายละเอียด *" required rows={3} value={str('description')} onChange={(v) => setField('description', v)} />
              <AdminImageUploadField label="รูปไอคอน / ภาพประกอบไอเทม" folder="items" value={str('imageUrl')} onChange={(v) => setField('imageUrl', v)} />
            </div>
          )}

          {/* NPCS FORM */}
          {kind === 'npcs' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField label="ชื่อ NPC (ไทย) *" required value={str('nameTh')} onChange={(v) => setField('nameTh', v)} placeholder="มาเรีย" />
                <TextField label="ชื่อ NPC (อังกฤษ) *" required value={str('nameEn')} onChange={(v) => setField('nameEn', v)} placeholder="Maria" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField
                  label="Slug *"
                  required
                  value={str('slug')}
                  onChange={(v) => {
                    setSlugTouched(true);
                    setField('slug', v);
                  }}
                />
                <SelectField
                  label="บทบาท (Role) *"
                  value={str('role')}
                  onChange={(v) => setField('role', v)}
                  options={Object.entries(NPC_ROLE_LABELS).map(([k, v]) => ({
                    value: k,
                    label: v.label,
                  }))}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <SelectField
                  label="ฤดูวันเกิด"
                  value={str('birthdaySeason')}
                  onChange={(v) => setField('birthdaySeason', v)}
                  options={[
                    { value: '', label: 'ไม่มีวันเกิดในเกม' },
                    ...(['SPRING', 'SUMMER', 'FALL', 'WINTER'] as Season[]).map((s) => ({
                      value: s,
                      label: `${SEASON_LABELS[s].th} (${SEASON_LABELS[s].en})`,
                    })),
                  ]}
                />
                <TextField label="วันที่เกิด (1-30)" type="number" value={str('birthdayDay')} onChange={(v) => setField('birthdayDay', v)} placeholder="11" />
                <TextField label="คู่แข่งความรัก (Rival)" value={str('rivalName')} onChange={(v) => setField('rivalName', v)} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField label="ที่อยู่ / จุดที่พบประจำ *" required value={str('location')} onChange={(v) => setField('location', v)} />
                <TextField label="ครอบครัว / ความสัมพันธ์" value={str('family')} onChange={(v) => setField('family', v)} />
              </div>
              <TextAreaField label="รายละเอียด *" required rows={3} value={str('description')} onChange={(v) => setField('description', v)} />
              <TextAreaField label="สรุปอีเวนต์หัวใจ / คู่แข่ง" rows={3} value={str('heartEventsSummary')} onChange={(v) => setField('heartEventsSummary', v)} />
              <AdminImageUploadField label="รูปตัวละคร NPC (Portrait)" folder="npcs" value={str('imageUrl')} onChange={(v) => setField('imageUrl', v)} />
            </div>
          )}

          {/* QUESTS FORM */}
          {kind === 'quests' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField label="ชื่อเควสต์ / เทศกาล (ไทย) *" required value={str('titleTh')} onChange={(v) => setField('titleTh', v)} />
                <TextField label="ชื่อ (อังกฤษ) *" required value={str('titleEn')} onChange={(v) => setField('titleEn', v)} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <TextField
                  label="Slug *"
                  required
                  value={str('slug')}
                  onChange={(v) => {
                    setSlugTouched(true);
                    setField('slug', v);
                  }}
                />
                <SelectField
                  label="ประเภท *"
                  value={str('type')}
                  onChange={(v) => setField('type', v)}
                  options={Object.entries(QUEST_TYPE_LABELS).map(([k, v]) => ({
                    value: k,
                    label: v.label,
                  }))}
                />
                <SelectField
                  label="ฤดูกาล *"
                  value={str('season')}
                  onChange={(v) => setField('season', v)}
                  options={Object.entries(SEASON_LABELS).map(([k, v]) => ({
                    value: k,
                    label: `${v.th} (${v.en})`,
                  }))}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <TextField label="ช่วงวัน/เวลา (เช่น วันที่ 8 ฤดูใบไม้ผลิ)" value={str('day')} onChange={(v) => setField('day', v)} />
                <TextField label="สถานที่" value={str('location')} onChange={(v) => setField('location', v)} />
                <TextField label="ลำดับ (Sort Order)" type="number" value={str('sortOrder')} onChange={(v) => setField('sortOrder', v)} />
              </div>
              <TextField label="เงื่อนไข *" required value={str('conditions')} onChange={(v) => setField('conditions', v)} />
              <TextField label="รางวัลที่ได้รับ *" required value={str('reward')} onChange={(v) => setField('reward', v)} />
              <TextAreaField label="ขั้นตอนการทำ (แยกทีละบรรทัด)" rows={3} value={str('steps')} onChange={(v) => setField('steps', v)} />
              <TextAreaField label="คำอธิบายเพิ่มเติม *" required rows={3} value={str('description')} onChange={(v) => setField('description', v)} />
              <AdminImageUploadField label="รูปภาพประกอบ (เช่น รูปถ่ายอัลบั้ม 16 ใบ)" folder="quests" value={str('imageUrl')} onChange={(v) => setField('imageUrl', v)} />
              <CheckboxField label="พลาดแล้วพลาดเลย (Missable)" checked={bool('missable')} onChange={(v) => setField('missable', v)} />
            </div>
          )}

          {/* LOCATIONS FORM */}
          {kind === 'locations' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField label="ชื่อสถานที่ (ไทย) *" required value={str('nameTh')} onChange={(v) => setField('nameTh', v)} />
                <TextField label="ชื่อสถานที่ (อังกฤษ) *" required value={str('nameEn')} onChange={(v) => setField('nameEn', v)} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <TextField
                  label="Slug *"
                  required
                  value={str('slug')}
                  onChange={(v) => {
                    setSlugTouched(true);
                    setField('slug', v);
                  }}
                />
                <SelectField
                  label="ประเภทสถานที่ *"
                  value={str('category')}
                  onChange={(v) => setField('category', v)}
                  options={Object.entries(LOCATION_CATEGORY_LABELS).map(([k, l]) => ({
                    value: k,
                    label: l,
                  }))}
                />
                <TextField label="เจ้าของร้าน / ผู้ดูแล" value={str('ownerName')} onChange={(v) => setField('ownerName', v)} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField label="เวลาเปิด-ปิด *" required value={str('openHours')} onChange={(v) => setField('openHours', v)} placeholder="09:00 - 17:00 น." />
                <TextField label="วันหยุด *" required value={str('closedDays')} onChange={(v) => setField('closedDays', v)} placeholder="ปิดวันเสาร์และวันอาทิตย์" />
              </div>
              <TextAreaField label="บริการและสินค้า (แยกทีละบรรทัด)" rows={4} value={str('services')} onChange={(v) => setField('services', v)} />
              <TextAreaField label="รายละเอียด *" required rows={3} value={str('description')} onChange={(v) => setField('description', v)} />
            </div>
          )}

          {/* RECIPES FORM */}
          {kind === 'recipes' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField label="ชื่อเมนู (ไทย) *" required value={str('nameTh')} onChange={(v) => setField('nameTh', v)} placeholder="#36 เมนูใหม่" />
                <TextField label="ชื่อเมนู (อังกฤษ) *" required value={str('nameEn')} onChange={(v) => setField('nameEn', v)} />
              </div>
              <TextField
                label="Slug (เช่น r36-menu-name) *"
                required
                value={str('slug')}
                onChange={(v) => {
                  setSlugTouched(true);
                  setField('slug', v);
                }}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextAreaField label="วัตถุดิบ / ส่วนผสม (แยกทีละบรรทัด) *" required rows={4} value={str('ingredients')} onChange={(v) => setField('ingredients', v)} />
                <TextAreaField label="วัสดุอุปกรณ์ (แยกทีละบรรทัด)" rows={4} value={str('utensils')} onChange={(v) => setField('utensils', v)} />
              </div>
              <TextAreaField label="วิธีปลดล็อกสูตร (จาก NPC) *" required rows={2} value={str('howToUnlock')} onChange={(v) => setField('howToUnlock', v)} />
              <TextField label="ผลลัพธ์ / คำอธิบายสูตร *" required value={str('effect')} onChange={(v) => setField('effect', v)} />
              <TextField label="หมายเหตุเพิ่มเติม (Notes)" value={str('notes')} onChange={(v) => setField('notes', v)} />
            </div>
          )}

          {/* Footer Buttons */}
          <div className="pt-4 border-t-2 border-[#e3d2b6] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="almanac-btn-cream px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="almanac-btn-primary px-5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>{isEdit ? 'บันทึกการแก้ไข' : 'สร้างรายการใหม่'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function buildInitialForm(
  kind: EditableEntityKind,
  record: Record<string, unknown> | null,
): Record<string, string | boolean> {
  if (kind === 'games') {
    const g = record as Partial<Game> | null;
    return {
      slug: g?.slug ?? '',
      titleEn: g?.titleEn ?? '',
      titleTh: g?.titleTh ?? '',
      platform: g?.platform ?? 'Nintendo 64',
      releaseYear: g?.releaseYear ? String(g.releaseYear) : '',
      genre: g?.genre ?? 'Farming Simulation / RPG',
      accentColor: g?.accentColor ?? '#4e8d32',
      coverImage: g?.coverImage ?? '',
      bannerImage: g?.bannerImage ?? '',
      description: g?.description ?? '',
      isPublished: g?.isPublished ?? true,
    };
  }
  if (kind === 'guides') {
    const g = record as Partial<Guide> | null;
    return {
      slug: g?.slug ?? '',
      title: g?.title ?? '',
      summary: g?.summary ?? '',
      category: g?.category ?? 'GETTING_STARTED',
      sortOrder: String(g?.sortOrder ?? 1),
      linkedRoute: g?.linkedRoute ?? '',
      content: g?.content ?? '',
      isPublished: g?.isPublished ?? true,
    };
  }
  if (kind === 'items') {
    const i = record as Partial<Item> | null;
    return {
      slug: i?.slug ?? '',
      nameTh: i?.nameTh ?? '',
      nameEn: i?.nameEn ?? '',
      category: i?.category ?? 'CROP',
      season: i?.season ?? 'ALL',
      buyPrice: i?.buyPrice !== null && i?.buyPrice !== undefined ? String(i.buyPrice) : '',
      sellPrice: i?.sellPrice !== null && i?.sellPrice !== undefined ? String(i.sellPrice) : '',
      growthDays: i?.growthDays !== null && i?.growthDays !== undefined ? String(i.growthDays) : '',
      regrowDays: i?.regrowDays !== null && i?.regrowDays !== undefined ? String(i.regrowDays) : '',
      obtainMethod: i?.obtainMethod ?? '',
      description: i?.description ?? '',
      imageUrl: i?.imageUrl ?? '',
    };
  }
  if (kind === 'npcs') {
    const n = record as Partial<Npc> | null;
    return {
      slug: n?.slug ?? '',
      nameTh: n?.nameTh ?? '',
      nameEn: n?.nameEn ?? '',
      role: n?.role ?? 'VILLAGER',
      birthdaySeason: n?.birthdaySeason ?? '',
      birthdayDay: n?.birthdayDay !== null && n?.birthdayDay !== undefined ? String(n.birthdayDay) : '',
      location: n?.location ?? '',
      family: n?.family ?? '',
      rivalName: n?.rivalName ?? '',
      description: n?.description ?? '',
      heartEventsSummary: n?.heartEventsSummary ?? '',
      imageUrl: n?.imageUrl ?? '',
    };
  }
  if (kind === 'quests') {
    const q = record as Partial<Quest> | null;
    return {
      slug: q?.slug ?? '',
      titleTh: q?.titleTh ?? '',
      titleEn: q?.titleEn ?? '',
      type: q?.type ?? 'QUEST',
      season: q?.season ?? 'ALL',
      day: q?.day ?? '',
      location: q?.location ?? '',
      conditions: q?.conditions ?? '',
      reward: q?.reward ?? '',
      steps: (q?.steps ?? []).join('\n'),
      description: q?.description ?? '',
      imageUrl: q?.imageUrl ?? '',
      missable: q?.missable ?? false,
      sortOrder: String(q?.sortOrder ?? 0),
    };
  }
  if (kind === 'locations') {
    const l = record as Partial<GameLocation> | null;
    return {
      slug: l?.slug ?? '',
      nameTh: l?.nameTh ?? '',
      nameEn: l?.nameEn ?? '',
      category: l?.category ?? 'SHOP',
      ownerName: l?.ownerName ?? '',
      openHours: l?.openHours ?? '09:00 - 17:00 น.',
      closedDays: l?.closedDays ?? 'เปิดทุกวัน',
      services: (l?.services ?? []).join('\n'),
      description: l?.description ?? '',
    };
  }
  const r = record as Partial<Recipe> | null;
  return {
    slug: r?.slug ?? '',
    nameTh: r?.nameTh ?? '',
    nameEn: r?.nameEn ?? '',
    ingredients: (r?.ingredients ?? []).join('\n'),
    utensils: (r?.utensils ?? ['ห้องครัว (Kitchen)']).join('\n'),
    howToUnlock: r?.howToUnlock ?? '',
    effect: r?.effect ?? 'บันทึกสูตรลงในสมุดตำราอาหาร (Recipe Book) ในห้องครัว',
    notes: r?.notes ?? '',
  };
}

function buildPayload(
  kind: EditableEntityKind,
  gameId: string,
  form: Record<string, string | boolean>,
  isEdit: boolean,
): Record<string, unknown> {
  const s = (k: string) => String(form[k] ?? '').trim();
  const optStr = (k: string) => {
    const v = s(k);
    return v ? v : undefined;
  };
  const b = (k: string) => Boolean(form[k]);

  if (kind === 'games') {
    return {
      slug: s('slug'),
      titleEn: s('titleEn'),
      titleTh: s('titleTh'),
      platform: s('platform'),
      releaseYear: parseOptionalInt(s('releaseYear')),
      genre: optStr('genre'),
      accentColor: optStr('accentColor'),
      coverImage: optStr('coverImage'),
      bannerImage: optStr('bannerImage'),
      description: s('description'),
      isPublished: b('isPublished'),
    };
  }

  const baseGameId = isEdit ? {} : { gameId };

  if (kind === 'guides') {
    return {
      ...baseGameId,
      slug: s('slug'),
      title: s('title'),
      summary: s('summary'),
      category: s('category') as GuideCategory,
      sortOrder: parseOptionalInt(s('sortOrder')) ?? 0,
      linkedRoute: optStr('linkedRoute'),
      content: String(form.content ?? ''),
      isPublished: b('isPublished'),
    };
  }

  if (kind === 'items') {
    return {
      ...baseGameId,
      slug: s('slug'),
      nameTh: s('nameTh'),
      nameEn: s('nameEn'),
      category: s('category') as ItemCategory,
      season: s('season') as Season,
      buyPrice: parseOptionalInt(s('buyPrice')),
      sellPrice: parseOptionalInt(s('sellPrice')),
      growthDays: parseOptionalInt(s('growthDays')),
      regrowDays: parseOptionalInt(s('regrowDays')),
      obtainMethod: s('obtainMethod'),
      description: s('description'),
      imageUrl: optStr('imageUrl'),
    };
  }

  if (kind === 'npcs') {
    const bSeason = s('birthdaySeason');
    return {
      ...baseGameId,
      slug: s('slug'),
      nameTh: s('nameTh'),
      nameEn: s('nameEn'),
      role: s('role') as NpcRole,
      birthdaySeason: bSeason ? (bSeason as Season) : undefined,
      birthdayDay: parseOptionalInt(s('birthdayDay')),
      location: s('location'),
      family: optStr('family'),
      rivalName: optStr('rivalName'),
      description: s('description'),
      heartEventsSummary: optStr('heartEventsSummary'),
      imageUrl: optStr('imageUrl'),
    };
  }

  if (kind === 'quests') {
    return {
      ...baseGameId,
      slug: s('slug'),
      titleTh: s('titleTh'),
      titleEn: s('titleEn'),
      type: s('type') as QuestType,
      season: s('season') as Season,
      day: optStr('day'),
      location: optStr('location'),
      conditions: s('conditions'),
      reward: s('reward'),
      steps: parseLines(String(form.steps ?? '')),
      description: s('description'),
      imageUrl: optStr('imageUrl'),
      missable: b('missable'),
      sortOrder: parseOptionalInt(s('sortOrder')) ?? 0,
    };
  }

  if (kind === 'locations') {
    return {
      ...baseGameId,
      slug: s('slug'),
      nameTh: s('nameTh'),
      nameEn: s('nameEn'),
      category: s('category') as LocationCategory,
      ownerName: optStr('ownerName'),
      openHours: s('openHours'),
      closedDays: s('closedDays'),
      services: parseLines(String(form.services ?? '')),
      description: s('description'),
    };
  }

  return {
    ...baseGameId,
    slug: s('slug'),
    nameTh: s('nameTh'),
    nameEn: s('nameEn'),
    ingredients: parseLines(String(form.ingredients ?? '')),
    utensils: parseLines(String(form.utensils ?? '')),
    howToUnlock: s('howToUnlock'),
    effect: s('effect'),
    notes: optStr('notes'),
  };
}

function TextField({
  label,
  value,
  onChange,
  required = false,
  type = 'text',
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-bold text-[#3b2614]">{label}</label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  required = false,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  rows?: number;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-bold text-[#3b2614]">{label}</label>
      <textarea
        required={required}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22] leading-relaxed"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-bold text-[#3b2614]">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl border-2 border-[#bfa27a] bg-white text-sm text-[#3b2614] font-medium focus:outline-none focus:border-[#5c3d22]"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2 text-xs font-bold text-[#3b2614] cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 accent-[#4e8d32] rounded cursor-pointer"
      />
      <span>{label}</span>
    </label>
  );
}
