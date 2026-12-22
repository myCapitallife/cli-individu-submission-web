import type { Submission } from "../pfa/shared";
export type MsRow = Pick<
  Submission,
  | "submission_no"
  | "no_spaj"
  | "submission_status"
  | "submission_date"
  | "product_name"
  | "premi"
  | "mata_uang"
  | "policyholder"
> & {
  product_code: string;
  pfa_full_name: string;
  pfa_user_code: string;
  company_bank_name: string | null;
  company_account_no: string | null;
  company_account_holder: string | null;
  cashback_type: "NB" | "KY" | null;
  nomor_slip_pb: string;
  version: string;
  proof_ext: string | null;
  resubmitted: boolean;
  submitted_at: string;
  submission_note: string | null;
  decisions: {
    log_id: number;
    action_code: "REJECT" | "RETURN_TO_PFA" | "APPROVE_RECON";
    action_by: string;
    action_name: string | null;
    action_at: string;
    remarks: string | null;
  }[];
};
