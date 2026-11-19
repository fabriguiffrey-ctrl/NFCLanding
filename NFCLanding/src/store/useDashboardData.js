import { useContext } from "react";

import { DashboardDataContext } from "./context";

export function useDashboardData() {
  const context = useContext(DashboardDataContext);
  if (!context) {
    throw new Error("useDashboardData debe usarse dentro de DashboardDataProvider");
  }
  return context;
}
