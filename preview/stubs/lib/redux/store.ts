import { configureStore } from "@reduxjs/toolkit";
import modals from "./features/modals/modalsSlice";

export type TPreviewUser = {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  account_verified_at: string | null;
};

export const createStore = (user: TPreviewUser | null) =>
  configureStore({
    reducer: {
      modals,
      userDetails: (state: TPreviewUser | null = user) => state
    }
  });

export type RootState = ReturnType<ReturnType<typeof createStore>["getState"]>;
