import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ROLE_LABEL, PENDING_STATUSES } from "@/lib/constants";
import type { PersonRow, PubRow } from "@/lib/data";
import { Empty } from "./ui";

export function PeopleTable({ people, pubs, showInstitute = false, actions }: { people: PersonRow[]; pubs?: PubRow[]; showInstitute?: boolean; actions?: (p: PersonRow) => ReactNode }) {
  if (!people.length) return <Empty>No people found.</Empty>;
  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <Table>
        <TableHeader><TableRow>
          <TableHead>Name</TableHead><TableHead>Role</TableHead><TableHead>Department</TableHead>
          {showInstitute && <TableHead>Institute</TableHead>}
          {pubs && <><TableHead className="text-right">Approved</TableHead><TableHead className="text-right">Pending</TableHead></>}
          <TableHead>Status</TableHead>{actions && <TableHead />}
        </TableRow></TableHeader>
        <TableBody>
          {people.map((p) => {
            const mine = pubs?.filter((x) => x.faculty_id === p.id) ?? [];
            return (
              <TableRow key={p.id}>
                <TableCell><p className="font-medium">{p.full_name}</p><p className="text-xs text-muted-foreground">{p.email}{p.employee_id ? ` · ${p.employee_id}` : ""}</p></TableCell>
                <TableCell className="whitespace-nowrap text-sm">{p.user_roles.map((r) => ROLE_LABEL[r.role]).join(", ") || "—"}</TableCell>
                <TableCell className="text-sm">{p.department ?? "—"}<p className="text-xs text-muted-foreground">{p.designation}</p></TableCell>
                {showInstitute && <TableCell className="whitespace-nowrap text-sm">{p.institutes?.code ?? "—"}</TableCell>}
                {pubs && <><TableCell className="text-right">{mine.filter((x) => x.status === "approved").length}</TableCell><TableCell className="text-right">{mine.filter((x) => PENDING_STATUSES.includes(x.status)).length}</TableCell></>}
                <TableCell>{p.is_active ? <Badge variant="outline" className="border-success text-success">Active</Badge> : <Badge variant="outline">Inactive</Badge>}{p.is_demo && <Badge variant="outline" className="ml-1">Demo</Badge>}</TableCell>
                {actions && <TableCell className="text-right">{actions(p)}</TableCell>}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
