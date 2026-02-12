import type { Incident, IncidentCreate } from "@/lib/types/incidents";

export interface IncidentWithPriority extends Omit<Incident, "severity"> {
  priority: string;
}

export interface IncidentFormData extends Omit<IncidentCreate, "severity"> {
  priority?: string;
}

export function mapSeverityToPriority(severity?: string | null): string {
  return String(severity ?? "medium").toLowerCase();
}

export function mapPriorityToSeverity(priority?: string | null): string {
  return String(priority ?? "medium").toLowerCase();
}

export function mapIncidentFromApi(apiIncident: Incident): IncidentWithPriority {
  return {
    ...apiIncident,
    priority: mapSeverityToPriority(apiIncident.severity)
  };
}

export function mapIncidentToApi(formData: IncidentFormData): IncidentCreate {
  const { priority, ...rest } = formData;
  return {
    ...rest,
    severity: mapPriorityToSeverity(priority)
  };
}

