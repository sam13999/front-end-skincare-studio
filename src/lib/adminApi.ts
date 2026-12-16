import { API_BASE_URL } from "./api";

export interface PaymentInfo {
  payment_status: "paid" | "unpaid" | "refunded" | "unknown";
  payment_amount?: number | string | null;
  payment_currency?: string | null;
  payment_provider?: string | null;
  payment_id?: string | null;
  paid_at?: string | null;
  offer?: "analyse" | "suivi" | null;
  promo_code?: string | null;
  base_amount?: number | null;
  analysis_status?: "queued" | "running" | "done" | "failed" | null;
}

export interface PromoCode {
  code: string;
  percent: number;
  expires_on?: string | null;
  max_uses?: number | null;
  uses: number;
  active: boolean;
  created_at: string;
  status: "active" | "inactive" | "expired" | "exhausted";
}

export interface AdminSessionSummary {
  session_id: string;
  display_name: string;
  first_name: string;
  email: string;
  created_at: string;
  updated_at: string;
  status: "completed" | "in_progress" | "failed" | "partial";
  review_revision?: string;
  review_status?: "pending_review" | "needs_correction" | "approved" | "sent";
  raw_status?: string | null;
  current_stage?: string | null;
  last_successful_stage?: string | null;
  failed_stage?: string | null;
  payment: PaymentInfo;
  email_status?: Record<string, unknown>;
  delivery?: {
    recipient?: string; html_status?: string; resend_status?: string; pdf_status?: string;
    link_active?: boolean; history?: Array<Record<string, unknown>>;
    attempts?: Record<string, { state?: string; started_at?: string; accepted_at?: string;
      provider?: string; message_id?: string; failure_reason?: string; count?: number; next_retry_at?: string }>;
  } | null;
  delivery_issue?: string | null;
  rerun_active?: string | null;
  html_available: boolean;
  pdf_available: boolean;
}

export interface AdminSessionsResponse {
  items: AdminSessionSummary[];
  total: number;
  stats: {
    sessions_today: number;
    sessions_complete: number;
    sessions_failed: number;
    sessions_paid: number;
    revenue_total: number;
    currency: string;
  };
}

export interface PromptRun {
  timestamp?: string | number | null;
  status?: string;
  raw_output?: string | null;
  parsed_output?: unknown;
  qa_report?: { status?: string; issues?: Array<{ severity?: string; code?: string; message?: string; path?: string; metadata?: Record<string, unknown> }> };
  input_payload?: unknown;
  debug_info?: { submitted_input?: unknown; submitted_repair_input?: unknown } & Record<string, unknown>;
  artifact_name?: string;
  repaired?: boolean;
}

export interface AdminDetailResponse {
  summary: AdminSessionSummary;
  user: {
    questionnaire: Record<string, unknown>;
    photos: Array<{ kind: string; url: string }>;
  };
  analysis: Record<string, unknown> & {
    zyla_raw?: unknown;
    zyla_normalized?: unknown;
    routine_diagnostics?: RoutineDiagnostics;
    zyla_maps?: Array<{ photo: string; name: string }>;
  };
  prompts: Record<string, PromptRun[]>;
  qa: {
    stages: Record<string, { status: "OK" | "Warnings" | "Blocage"; issues: Array<{ code?: string; severity?: string; message?: string; stage?: string; metadata?: Record<string, unknown> }> }>;
    issues: Array<{ code?: string; severity?: string; message?: string; detail?: string; stage?: string; metadata?: Record<string, unknown> }>;
    totals: { ok: number; warnings: number; blocking: number };
    raw?: unknown;
  };
  artifacts: Array<{ name: string; path: string; size: number; modified_at: string; media_type: string }>;
  history: Array<Record<string, unknown>>;
  rerun_history: Array<Record<string, unknown>>;
  raw_session: Record<string, unknown>;
}

export type EditPath = Array<string | number>;
export interface AdminValidationIssue {
  code: string; message: string; severity: string; path?: EditPath;
  section_id?: string; field_label?: string;
}
export class AdminValidationError extends Error {
  constructor(message: string, public readonly issues: AdminValidationIssue[]) {
    super(message);
    this.name = "AdminValidationError";
  }
}
export interface ZylaDetection {
  id: string;
  source_photo: string;
  signal_id?: string;
  title: string;
  /** Libellé clair pour le menu de cadrage (ce qui a été détecté). */
  menu_label?: string;
  zone: string;
  confidence: number | null;
  rect: [number, number, number, number];
  source_width: number;
  source_height: number;
}

export interface ReportEditing {
  detections?: ZylaDetection[];
  fields: Array<{ path: EditPath; label: string; section: string; section_id?: string;
    context?: string; optional?: boolean; value: string; original_value?: string }>;
  zooms: Array<{ signal_id: string; source_photo: string; crop_box: number[]; crop_method: string; source_width: number; source_height: number; title: string }>;
  history: Array<{ revision: number; action: string; reason: string; snapshot: string }>;
  review_revision: string;
}

async function adminFetch<T>(token: string, path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.headers || {}),
      "X-Admin-Token": token,
      Authorization: `Bearer ${token}`,
    },
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = body && typeof body === "object"
      ? String((body as { message?: string; detail?: { message?: string } }).detail?.message || (body as { message?: string }).message || "")
      : "";
    const validation = Array.isArray(body?.detail)
      ? body.detail.map((item: { msg?: string }) => item.msg?.replace(/^Value error, /, "")).filter(Boolean).join(" ")
      : "";
    const issues = Array.isArray(body?.detail?.issues) ? body.detail.issues as AdminValidationIssue[] : [];
    const text = message || validation || (response.status === 401 ? "Token admin invalide." : "Erreur admin.");
    throw issues.length ? new AdminValidationError(text, issues) : new Error(text);
  }
  return body as T;
}

export const fetchPromoCodes = (token: string) =>
  adminFetch<{ items: PromoCode[] }>(token, "/v1/admin/promo-codes", { cache: "no-store" });

export const createPromoCode = (token: string, payload: { code: string; percent: number; expires_on?: string | null; max_uses?: number | null }) =>
  adminFetch<PromoCode>(token, "/v1/admin/promo-codes", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
  });

export const setPromoCodeActive = (token: string, code: string, active: boolean) =>
  adminFetch<PromoCode>(token, `/v1/admin/promo-codes/${encodeURIComponent(code)}`, {
    method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active }),
  });

export async function adminAuthCheck(token: string): Promise<void> {
  await adminFetch<{ authenticated: boolean }>(token, "/v1/admin/auth/check");
}

export async function fetchAdminSessions(token: string, params: { search?: string; status?: string; payment?: string } = {}): Promise<AdminSessionsResponse> {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.status) query.set("status", params.status);
  if (params.payment) query.set("payment", params.payment);
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return adminFetch<AdminSessionsResponse>(token, `/v1/admin/sessions${suffix}`);
}

export async function fetchAdminSession(token: string, sessionId: string): Promise<AdminDetailResponse> {
  return adminFetch<AdminDetailResponse>(token, `/v1/admin/session/${encodeURIComponent(sessionId)}`, { cache: "no-store" });
}

export async function fetchAdminArtifact(token: string, sessionId: string, kind: string): Promise<Blob> {
  const response = await fetch(`${API_BASE_URL}/v1/admin/session/${encodeURIComponent(sessionId)}/artifact/${kind.split("/").map(encodeURIComponent).join("/")}`, {
    cache: "no-store",
    headers: {
      "X-Admin-Token": token,
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) throw new Error("Artefact introuvable.");
  return response.blob();
}

export interface RerunPlan {
  available: boolean; message?: string; full_pipeline_available: boolean;
  last_validated?: string; resume_from?: string; reused?: string[];
  recalculated?: string[]; llm_calls?: string[];
}
export const fetchRerunPlan = (token: string, sessionId: string) =>
  adminFetch<RerunPlan>(token, `/v1/admin/session/${encodeURIComponent(sessionId)}/rerun/plan`, { cache: "no-store" });

export async function rerunAdminSession(token: string, sessionId: string, reason?: string, stage: "resume" | "full_pipeline" = "full_pipeline"): Promise<Record<string, unknown>> {
  return adminFetch<Record<string, unknown>>(token, `/v1/admin/session/${encodeURIComponent(sessionId)}/rerun`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stage, reason: reason || null }),
  });
}

export async function commandAdminDelivery(token: string, sessionId: string, action: "send" | "resend", revision?: string) {
  return adminFetch<Record<string, unknown>>(token, `/v1/admin/session/${encodeURIComponent(sessionId)}/delivery`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, expected_revision: revision, request_id: action === "resend" ? crypto.randomUUID() : undefined }),
  });
}

export async function resendAdminEmail(token: string, sessionId: string): Promise<Record<string, unknown>> {
  return adminFetch<Record<string, unknown>>(token, `/v1/admin/session/${encodeURIComponent(sessionId)}/resend-email`, {
    method: "POST",
  });
}


export async function reviewAdminReport(token: string, sessionId: string, action: "approve" | "reject", expectedRevision: string, reason?: string) {
  return adminFetch<Record<string, unknown>>(token, `/v1/admin/session/${encodeURIComponent(sessionId)}/review`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, expected_revision: expectedRevision, reason }),
  });
}

const editingPath = (sessionId: string) => `/v1/admin/session/${encodeURIComponent(sessionId)}/editing`;

export const fetchReportEditing = (token: string, sessionId: string) =>
  adminFetch<ReportEditing>(token, editingPath(sessionId), { cache: "no-store" });

export const saveReportText = (token: string, sessionId: string, expectedRevision: string, changes: Array<{ path: EditPath; value: string }>) =>
  adminFetch<{ review_revision: string }>(token, `${editingPath(sessionId)}/text`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expected_revision: expectedRevision, changes }),
  });

export const saveReportCrop = (token: string, sessionId: string, index: number, expectedRevision: string, rect: number[], detectionId?: string) =>
  adminFetch<{ review_revision: string }>(token, `${editingPath(sessionId)}/zoom/${index}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expected_revision: expectedRevision, rect, detection_id: detectionId }),
  });

export const deleteReportZoom = (token: string, sessionId: string, index: number, expectedRevision: string) =>
  adminFetch<{ review_revision: string }>(token, `${editingPath(sessionId)}/zoom/${index}`, {
    method: "DELETE", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expected_revision: expectedRevision }),
  });

export const revertReport = (token: string, sessionId: string, revision: number, expectedRevision: string) =>
  adminFetch<{ review_revision: string }>(token, `${editingPath(sessionId)}/revert`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expected_revision: expectedRevision, revision }),
  });

export async function fetchOriginalZoom(token: string, sessionId: string, index: number, detectionId?: string): Promise<Blob> {
  const query = detectionId ? `?${new URLSearchParams({ detection_id: detectionId })}` : "";
  const response = await fetch(`${API_BASE_URL}${editingPath(sessionId)}/zoom/${index}/original${query}`, {
    headers: { "X-Admin-Token": token, Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("Photo originale indisponible.");
  return response.blob();
}

export async function fetchZylaMap(token: string, sessionId: string, photo: string, name: string): Promise<Blob> {
  const path = [sessionId, photo, name].map(encodeURIComponent);
  const response = await fetch(`${API_BASE_URL}/v1/admin/session/${path[0]}/zyla-map/${path[1]}/${path[2]}`, {
    cache: "no-store",
    headers: { "X-Admin-Token": token, Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("Carte Zyla indisponible ou illisible.");
  return response.blob();
}

export const routineMoments = ["matin", "soir", "hebdomadaire"] as const;
export type RoutineMoment = typeof routineMoments[number];
export interface FrequencyPlan {
  initial_per_week: number | null;
  maximum_per_week: number | null;
  days: number[];
  excluded_days: number[];
  alternate_with: string[];
  pair_with: string[];
  progression: string;
  jours_initialement?: number[];
  jours_cibles?: number[];
  condition_progression?: string;
  condition_utilisation?: string;
}
export interface FrequencyPlanV2 {
  initial_per_week: number;
  maximum_per_week: number;
  jours_initialement?: number[];
  jours_cibles?: number[];
  move_from?: "matin" | "soir";
}
export type WeeklyNight = { status: "active" | "recovery" | "rest"; product_ids: string[]; support_product_ids?: string[] };
export type WeeklyPlan = { initial: WeeklyNight[]; progressed: WeeklyNight[] };
export interface RoutineFrequency {
  id_produit: string;
  name: string;
  initial_per_week: number | null;
  maximum_per_week: number | null;
  moments: RoutineMoment[];
  coordinates_with: string[];
}
export interface RoutineWarning { code: string; message: string; id_produit?: string; product_ids?: string[] }
export interface RoutineCandidate {
  id: string;
  route_id: string;
  frequencies: RoutineFrequency[];
  warnings: RoutineWarning[];
  texts_to_review: string[];
  stale: boolean;
}
export interface FrequencyDraft {
  id: string; base_revision: string; applied: boolean;
  changes: Array<{ id_produit: string; moments: Partial<Record<RoutineMoment, FrequencyPlan | FrequencyPlanV2>> }>;
  validation: { status: string; issues: RoutineWarning[] };
}
export interface ReplacementOption {
  id_produit: string;
  name: string;
  moments: RoutineMoment[];
  /** Moments du produit actuel que ce remplaçant ne couvre pas : à retirer d’abord. */
  missing_moments: RoutineMoment[];
}

export interface RoutineView {
  calendar_contract?: "v2" | "legacy";
  review_revision: string;
  active_version: number | null;
  frequency_draft?: FrequencyDraft | null;
  weekly_plan?: WeeklyPlan | null;
  source: "initial" | "prompt_4";
  adjusted_products: string[];
  route_id: string;
  initial_route_id: string;
  initial_frequencies: RoutineFrequency[];
  frequencies: RoutineFrequency[];
  products: Array<{ id_produit: string; name: string; calendar_role?: "corrective" | "soothing" | "barrier" | "cleanser" | "spf" | "complement"; allowed_moments?: RoutineMoment[]; moments: Partial<Record<RoutineMoment, Partial<FrequencyPlan>>>;
    /** Autres produits proposés pour le même besoin (remplacement sans appel IA). */
    alternatives?: ReplacementOption[] }>;
  /** Produits facultatifs « Pour aller plus loin », hors calendrier. */
  optional_products?: Array<{ id_produit: string; produit: string; pourquoi: string; demarrage: string }>;
  application_order?: Record<RoutineMoment, string[]>;
  warnings: RoutineWarning[];
  texts_to_review: string[];
  routes: Array<{
    route_id: string;
    nom: string;
    logique_technique: string;
    difference_majeure: string;
    available: boolean;
    missing_required_levers: string[];
    nombre_produits_cible: number | null;
    treatments: number;
    intensities?: string[];
    precautions: string[];
  }>;
  candidate: RoutineCandidate | null;
  editable: boolean;
}

const routinePath = (sessionId: string) => `${editingPath(sessionId)}/routine`;
export const fetchRoutine = (token: string, sessionId: string) =>
  adminFetch<RoutineView>(token, routinePath(sessionId), { cache: "no-store" });

function routinePost<T>(token: string, sessionId: string, action: string, revision: string, data: object) {
  return adminFetch<T>(token, `${routinePath(sessionId)}/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expected_revision: revision, ...data }),
  });
}

export const saveFrequencies = (token: string, sessionId: string, revision: string,
  changes: Array<{ id_produit: string; moments: Partial<Record<RoutineMoment, FrequencyPlan | FrequencyPlanV2>> }>,
  weeklyPlan?: WeeklyPlan) =>
  routinePost<{ review_revision: string }>(token, sessionId, "frequencies", revision, { changes, weekly_plan: weeklyPlan });
export const saveApplicationOrder = (token: string, sessionId: string, revision: string,
  order: Record<RoutineMoment, string[]>) =>
  routinePost<{ review_revision: string }>(token, sessionId, "order", revision, { order });
export const removeRoutineProduct = (token: string, sessionId: string, revision: string, productId: string) =>
  routinePost<{ review_revision: string; texts_to_review?: string[] }>(token, sessionId, "remove", revision,
    { id_produit: productId });
export const removeRoutineMoment = (token: string, sessionId: string, revision: string, productId: string, moment: RoutineMoment) =>
  routinePost<{ review_revision: string; texts_to_review?: string[] }>(token, sessionId, "remove-moment", revision,
    { id_produit: productId, moment });
export const replaceRoutineProduct = (token: string, sessionId: string, revision: string, productId: string,
  newProductId: string, reason = "") =>
  routinePost<{ review_revision: string; texts_to_review?: string[] }>(token, sessionId, "replace", revision,
    { id_produit: productId, nouveau_id_produit: newProductId, pourquoi: reason });
export const saveFrequencyDraft = (token: string, sessionId: string, revision: string,
  draftRevision: string | null, changes: Array<{ id_produit: string; moments: Partial<Record<RoutineMoment, FrequencyPlan | FrequencyPlanV2>> }>) =>
  routinePost<FrequencyDraft>(token, sessionId, "frequencies/draft", revision,
    { changes, draft_revision: draftRevision });
export const discardFrequencyDraft = (token: string, sessionId: string, revision: string, draftRevision: string) =>
  routinePost<{ review_revision: string }>(token, sessionId, "frequencies/draft/discard", revision,
    { draft_revision: draftRevision });
export const rerunPrompt4 = (token: string, sessionId: string, revision: string, routeId: string | null) =>
  routinePost<RoutineCandidate>(token, sessionId, "prompt4", revision, { route_id: routeId });
export const decideRoutineCandidate = (token: string, sessionId: string, revision: string, candidateId: string, accept: boolean) =>
  routinePost<{ review_revision: string }>(token, sessionId, "prompt4/decision", revision, { candidate_id: candidateId, accept });

export async function fetchRoutineCandidatePdf(token: string, sessionId: string, candidateId: string) {
  const response = await fetch(`${API_BASE_URL}${routinePath(sessionId)}/prompt4/${encodeURIComponent(candidateId)}/pdf`, {
    cache: "no-store", headers: { "X-Admin-Token": token, Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("Aperçu de la proposition indisponible.");
  return response.blob();
}

export interface RouteDiagnostic {
  route_id: string;
  status: "valid" | "needs_correction" | "unavailable";
  reason?: string;
  issues: RoutineWarning[];
  missing_required_levers: string[];
  attempts: Array<{ method: string; error?: string; validation?: { status: string; issues?: RoutineWarning[] } }>;
  levers: Array<{
    id: string; role: string; required: boolean; needs: string[]; subcategories: string[];
    moments: RoutineMoment[]; products: Array<{ id: string; name: string }>;
    excluded?: Array<{ id: string; name?: string; reason: string; representative?: string }>;
    outside_requested_subcategories?: number;
  }>;
}

export interface RoutineDiagnostics {
  routes: RouteDiagnostic[];
  files: string[];
  shortlist_issues: RoutineWarning[];
}

export interface RouteSchedule {
  cadence: "daily" | "weekly" | "as_needed";
  initial_per_week: number; maximum_per_week: number; replaces_product_id: string;
  days: number[]; excluded_days: number[]; alternate_with: string[]; pair_with: string[];
}
export interface RouteLine {
  id_produit: string; levier_id: string; moment: RoutineMoment; schedule: RouteSchedule; reason: string;
}
export interface RouteLineV2 {
  id_produit: string; levier_id: string; reason: string;
}
export interface RouteEditorData {
  calendar_contract?: "v2" | "legacy";
  review_revision: string; route_id: string; editable: boolean; status: RouteDiagnostic["status"];
  levers: Array<{ levier_id: string; role: string; moments: RoutineMoment[]; besoins_couverts: string[] }>;
  products: Array<{ id: string; name: string; brand?: string; subcategory: string; moments: RoutineMoment[] }>;
  items: RouteLine[]; draft_revision: string | null; history: string[]; issues: RoutineWarning[];
  candidate?: RoutineCandidate | null;
}

const routeEditorPath = (sessionId: string, routeId: string) =>
  `${routinePath(sessionId)}/routes/${encodeURIComponent(routeId)}`;
export const fetchRouteEditor = (token: string, sessionId: string, routeId: string) =>
  adminFetch<RouteEditorData>(token, routeEditorPath(sessionId, routeId), { cache: "no-store" });
export const saveRouteEditor = (token: string, sessionId: string, routeId: string, data: {
  expected_revision: string; draft_revision: string | null; items: (RouteLine | RouteLineV2)[];
  arbitrate: boolean; restore_revision?: string;
}) => adminFetch<{
  id: string; items: RouteLine[];
  validation: { status: string; issues: RoutineWarning[] };
  candidate?: RoutineCandidate; arbitration_error?: string;
}>(token, routeEditorPath(sessionId, routeId), {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
});

export interface VisitTotals { views: number; visitors: number }
export interface VisitsSummary {
  today: VisitTotals;
  last_7_days: VisitTotals;
  last_30_days: VisitTotals;
  series: Array<{ day: string; views: number; visitors: number }>;
  top_pages: Array<{ name: string; views: number }>;
  top_sources: Array<{ name: string; views: number }>;
}

export const fetchVisits = (token: string, days = 30) =>
  adminFetch<VisitsSummary>(token, `/v1/admin/visits?days=${days}`, { cache: "no-store" });
