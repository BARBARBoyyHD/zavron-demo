"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { LuPlus, LuShieldCheck } from "react-icons/lu";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { actorFrom, ROLE_LABELS, useSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { store, useDemoData } from "@/lib/store";
import type { User } from "@/lib/types";
import { userSchema, validationErrors, type UserInput } from "@/lib/validation";

const inputClass = "h-10 bg-white";
const labelClass = "mb-1.5 text-[13px] font-semibold text-muted-text";

function UserEditorForm({ user, onClose }: { user: User | null; onClose: () => void }) {
  const session = useSession();
  const actor = actorFrom(session);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const {
    register,
    handleSubmit,
    control,
    formState: { isSubmitting },
  } = useForm<UserInput>({
    defaultValues: user
      ? { name: user.name, email: user.email, role: user.role, isActive: user.isActive, password: "" }
      : { name: "", email: "", role: "BOOKING_STAFF", isActive: true, password: "" },
  });

  const onSubmit = (values: UserInput) => {
    const parsed = userSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(validationErrors(parsed.error));
      return;
    }
    setErrors({});
    const result = store.saveUser(parsed.data, user?.id ?? null, actor);
    if (!result.ok) {
      if (result.error.toLowerCase().includes("email")) setErrors({ email: result.error });
      toast.error(result.error);
      return;
    }
    toast.success(user ? "User updated" : "Staff account created");
    onClose();
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="user-name" className={labelClass}>Name</Label>
        <Input id="user-name" className={inputClass} aria-invalid={Boolean(errors.name)} {...register("name")} />
        {errors.name ? <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">{errors.name}</p> : null}
      </div>
      <div>
        <Label htmlFor="user-email" className={labelClass}>Email</Label>
        <Input id="user-email" type="email" className={inputClass} aria-invalid={Boolean(errors.email)} {...register("email")} />
        {errors.email ? <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">{errors.email}</p> : null}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="user-role" className={labelClass}>Role</Label>
          <select id="user-role" className="h-10 w-full rounded-lg border border-input bg-white px-2.5 text-sm" {...register("role")}>
            <option value="ADMIN">Administrator — full access</option>
            <option value="BOOKING_STAFF">Booking Staff — bookings & customers</option>
            <option value="CONTENT_EDITOR">Content Editor — catalog & website content</option>
          </select>
        </div>
        <div>
          <Label htmlFor="user-password" className={labelClass}>
            {user ? "Reset password" : "Initial password"}
          </Label>
          <Input
            id="user-password"
            type="password"
            autoComplete="new-password"
            placeholder={user ? "Leave empty to keep current" : "At least 6 characters"}
            className={inputClass}
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          {errors.password ? <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">{errors.password}</p> : null}
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 rounded-xl bg-cream px-3.5 py-3">
        <div>
          <Label htmlFor="user-active" className="text-sm font-medium">Active account</Label>
          <p className="text-xs text-muted-text">Inactive accounts cannot sign in.</p>
        </div>
        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <Switch id="user-active" checked={field.value} onCheckedChange={field.onChange} />
          )}
        />
      </div>
      <p className="text-xs text-muted-text">
        Demo note: credentials are stored locally in this browser for the pitch. Passwords are never
        shown in the user list.
      </p>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {user ? "Save changes" : "Create account"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function AdminUsersPage() {
  const data = useDemoData();
  const session = useSession();
  const actor = actorFrom(session);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [toggleTarget, setToggleTarget] = useState<User | null>(null);

  const users = [...data.users].sort((a, b) => a.name.localeCompare(b.name));
  const activeAdmins = data.users.filter((u) => u.role === "ADMIN" && u.isActive).length;

  const openNew = () => {
    setEditing(null);
    setEditorOpen(true);
  };
  const openEdit = (user: User) => {
    setEditing(user);
    setEditorOpen(true);
  };

  const confirmToggle = () => {
    if (!toggleTarget) return;
    const result = store.toggleUserActive(toggleTarget.id, actor);
    if (!result.ok) toast.error(result.error);
    else toast.success(toggleTarget.isActive ? "Account deactivated" : "Account activated");
    setToggleTarget(null);
  };

  return (
    <>
      <PageHeader
        title="Users"
        description="Staff accounts and their roles. At least one active administrator always remains."
        actions={
          <Button size="sm" className="rounded-full px-4" onClick={openNew}>
            <LuPlus className="size-4" aria-hidden /> Add user
          </Button>
        }
      />

      <div className="rounded-2xl border border-outline bg-white">
        {users.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<LuShieldCheck className="size-5" aria-hidden />}
              title="No users yet"
              description="Create the first staff account."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last login</TableHead>
                <TableHead className="pr-5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => {
                const isLastAdmin = user.role === "ADMIN" && user.isActive && activeAdmins === 1;
                return (
                  <TableRow key={user.id}>
                    <TableCell className="pl-5 font-medium whitespace-nowrap">
                      {user.name}
                      {user.id === session?.userId ? (
                        <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-muted-text">
                          You
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell className="whitespace-nowrap">{ROLE_LABELS[user.role]}</TableCell>
                    <TableCell>
                      <span
                        className={
                          user.isActive
                            ? "inline-flex items-center rounded-full bg-[#e0f0e7] px-2.5 py-0.5 text-xs font-semibold text-[#145c38]"
                            : "inline-flex items-center rounded-full bg-[#f1f1ef] px-2.5 py-0.5 text-xs font-semibold text-muted-text"
                        }
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs whitespace-nowrap text-muted-text">
                      {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "Never"}
                    </TableCell>
                    <TableCell className="pr-5">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(user)}>
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isLastAdmin}
                          title={isLastAdmin ? "The last active administrator cannot be deactivated" : undefined}
                          className={user.isActive ? "text-destructive" : undefined}
                          onClick={() => setToggleTarget(user)}
                        >
                          {user.isActive ? "Deactivate" : "Activate"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${editing.name}` : "Add staff account"}</DialogTitle>
            <DialogDescription>
              Roles decide which admin areas a user can open. Navigation adjusts automatically.
            </DialogDescription>
          </DialogHeader>
          {editorOpen ? (
            <UserEditorForm key={editing?.id ?? "new"} user={editing} onClose={() => setEditorOpen(false)} />
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={toggleTarget !== null}
        onOpenChange={(open) => {
          if (!open) setToggleTarget(null);
        }}
        title={
          toggleTarget?.isActive
            ? `Deactivate ${toggleTarget?.name ?? "user"}?`
            : `Activate ${toggleTarget?.name ?? "user"}?`
        }
        description={
          toggleTarget?.isActive
            ? "The user will be signed out on their next visit and cannot sign in while inactive."
            : "The user will be able to sign in again with their existing password."
        }
        confirmLabel={toggleTarget?.isActive ? "Deactivate" : "Activate"}
        destructive={toggleTarget?.isActive}
        onConfirm={confirmToggle}
      />
    </>
  );
}
