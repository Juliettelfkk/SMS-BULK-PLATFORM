import { useState } from "react";

export function useUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  //fetching 
  return {
    users: [],
    isLoading: false,
    isError: false,
    refetch: () => {},
  };
}