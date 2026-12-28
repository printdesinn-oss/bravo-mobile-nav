import Preview from "../../preview/Preview";

type TPageProps = {
  searchParams: Promise<{ who?: string; edit?: string; open?: string }>;
};

const Page = async ({ searchParams }: TPageProps) => {
  const { who = "player", edit, open } = await searchParams;

  return (
    <Preview
      key={who}
      who={who}
      isEditMode={edit === "1"}
      hasOpenPreview={open === "1"}
    />
  );
};

export default Page;
