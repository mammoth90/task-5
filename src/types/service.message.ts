export type ServiceMessage = {
  status: "success" | "danger" | "info" | "warning";
  text: string;
} | null;
