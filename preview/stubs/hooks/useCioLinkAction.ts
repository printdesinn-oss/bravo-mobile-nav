import { OpenAction, QueryParams } from "@/enums";

export const getOpenAction = (link: string | undefined): OpenAction | null => {
  const value = new URL(link || "/", "http://localhost").searchParams.get(QueryParams.Open);

  return Object.values(OpenAction).find((action) => action === value) ?? null;
};
