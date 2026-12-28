import { cookies } from "next/headers";
import Preview from "../../preview/Preview";

type TPageProps = {
  searchParams: Promise<{ who?: string; edit?: string; open?: string; rows?: string }>;
};

const Page = async ({ searchParams }: TPageProps) => {
  const { who: queryWho, edit, open, rows } = await searchParams;
  // Links in the menus lead to pages without "who": keep the visitor chosen before.
  const who = queryWho ?? (await cookies()).get("preview-who")?.value ?? "player";

  return (
    <Preview
      key={who}
      who={who}
      isEditMode={edit === "1"}
      hasOpenPreview={open === "1"}
      hasAllRows={rows === "all"}
    />
  );
};

export default Page;
