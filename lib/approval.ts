export function isApprover(level?: string | null) {
  return ["BBC", "BBH", "DIRBCI", "DIRCLI1", "DIRCLI2"].includes(level ?? "");
}

export function portalHome(level?: string | null) {
  if (isApprover(level)) return "/approval";
  if (level === "MS") return "/ms";
  if (level === "PFA") return "/pfa";
  return "/dashboard";
}

