"use client";

import { Course } from "@prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { Pencil } from "lucide-react";
import Link from "next/link";
import { ArrowUpDown } from "lucide-react";

import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

export const columns: ColumnDef<Course>[] = [
  {
    accessorKey: "title", // course.title
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Title
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: "isPublished",
    header: "Course Status",
    cell: ({ row }) => {
      const { isPublished, reviewStatus } = row.original;
      const label = isPublished
        ? "Published"
        : { DRAFT: "Draft", PENDING: "In review", APPROVED: "Unpublished", REJECTED: "Needs changes" }[reviewStatus];

      return <Badge variant={isPublished ? "default" : "outline"}>{label}</Badge>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <Link
        href={`/instructor/courses/${row.original.id}/basic`}
        className="flex gap-2 items-center hover:text-shujaa"
      >
        <Pencil className="h-4 w-4" /> Update
      </Link>
    ),
  },
];
