"use client";

import { useState } from "react";

import { useRolePageQuery } from "@/features/team/api/team.queries";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";

export function useRolesPage() {
  const canManage = useCan()(Permissions.Role.Manage);
  const [search, setSearch] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const roles = useRolePageQuery({ search, pageNumber, pageSize });
  const page = roles.data;

  return {
    canManage,
    search,
    setSearch,
    setPageNumber,
    pageSize,
    setPageSize,
    roles,
    page,
  };
}
