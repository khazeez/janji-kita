export type PlanKind = 'TASK' | 'VENDOR' | 'BUDGET' | 'LIMIT' | 'RUNDOWN';

export interface PlanItem {
  planId: string;
  invitationId: string;
  kind: PlanKind;
  title: string;
  /** Penanggung jawab, atau nama vendor untuk anggaran */
  note: string | null;
  /** Jenis vendor, misalnya "Katering" */
  category: string | null;
  phone: string | null;
  /** "2026-05-01" */
  dueDate: string | null;
  /** "08:00:00" (WIB) */
  startTime: string | null;
  amount: number;
  paid: number;
  /** Tugas: kapan beres. Vendor: kapan dipilih. */
  doneAt: string | null;
  createdAt: string;
}

/** Isian yang boleh diubah pengguna */
export interface PlanInput {
  title: string;
  note?: string | null;
  category?: string | null;
  phone?: string | null;
  dueDate?: string | null;
  startTime?: string | null;
  amount?: number;
  paid?: number;
}
