export type TVipProgressLevel = {
  tagId: number;
  name: string;
  state: "achieved" | "active" | "locked";
  progress: number;
};

export type TVipProgressResponse = {
  currentLevel: { tagId: number; name: string };
  predictedLevel: { tagId: number; name: string };
  levels: TVipProgressLevel[];
};
