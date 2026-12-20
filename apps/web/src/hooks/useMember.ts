// Keeps the browser member token in localStorage and React state.

import { useState } from "react";
import { getToken, saveToken } from "../api/client";

export function useMember() {
  const [token, setTokenState] = useState(getToken);

  const setToken = (value: string): void => {
    saveToken(value);
    setTokenState(value);
  };

  return { token, setToken };
}
