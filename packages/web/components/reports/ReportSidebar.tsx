"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { api } from "@/lib/api";
import type { ReportsResponse } from "@/hooks/useReports";

type Report = ReportsResponse["data"][number];

interface ReportSidebarProps {
  report: Report | null;
  onClose: () => void;
}

const STATUS_TRANSITIONS: Record<string, { label: string; next: string } | undefined> = {
  new: { label: "Acknowledge", next: "acknowledged" },
  acknowledged: { label: "Mark Assigned", next: "assigned" },
  assigned: { label: "Resolve", next: "resolved" },
};

export function ReportSidebar({ report, onClose }: ReportSidebarProps) {
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState("");
  const [newAssignee, setNewAssignee] = useState("");

  const advanceMutation = useMutation({
    mutationFn: (status: string) =>
      api.patch(`/reports/${report!.id}`, { status }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });

  const commentMutation = useMutation({
    mutationFn: (text: string) =>
      api.post(`/reports/${report!.id}/comments`, { text }),
    onSuccess: () => {
      setCommentText("");
      void queryClient.invalidateQueries({ queryKey: ["reports", report!.id] });
    },
  });

  const assignMutation = useMutation({
    mutationFn: (assignedTo: string) =>
      api.post(`/reports/${report!.id}/assign`, { assignedTo }),
    onSuccess: () => {
      setNewAssignee("");
      void queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });

  if (!report) {
    return (
      <aside className="w-80 bg-white border-l border-gray-200 flex items-center justify-center text-gray-400 text-sm">
        Select a marker to view details
      </aside>
    );
  }

  const transition = STATUS_TRANSITIONS[report.status];

  return (
    <aside className="w-80 bg-white border-l border-gray-200 flex flex-col overflow-y-auto">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <h2 className="font-semibold text-gray-800">Report Details</h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600"
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      <div className="p-4 space-y-4 flex-1">
        {report.imageUrl && (
          <img
            src={report.imageUrl}
            alt="Sighting"
            className="w-full h-40 object-cover rounded-lg"
          />
        )}

        <div>
          <p className="font-medium text-gray-900">{report.text}</p>
          <p className="text-sm text-gray-500">
            {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-gray-500">Count</span>
            <p className="font-medium">{report.numberTotal}</p>
          </div>
          <div>
            <span className="text-gray-500">Babies</span>
            <p className="font-medium">{report.secondaryAttribute}</p>
          </div>
          <div>
            <span className="text-gray-500">Status</span>
            <div className="mt-0.5">
              <StatusBadge status={report.status} />
            </div>
          </div>
          <div>
            <span className="text-gray-500">Date</span>
            <p className="font-medium">
              {new Date(report.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {report.notes && (
          <div>
            <p className="text-xs text-gray-500 mb-1">Notes</p>
            <p className="text-sm">{report.notes}</p>
          </div>
        )}

        {/* Status transition */}
        {transition && (
          <Button
            variant="primary"
            className="w-full"
            loading={advanceMutation.isPending}
            onClick={() => advanceMutation.mutate(transition.next)}
          >
            {transition.label}
          </Button>
        )}

        {/* Assign */}
        <div>
          <p className="text-xs font-medium text-gray-500 mb-1">Assign to</p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="User ID…"
              value={newAssignee}
              onChange={(e) => setNewAssignee(e.target.value)}
              className="flex-1 rounded border border-gray-300 px-2 py-1 text-sm"
            />
            <Button
              size="sm"
              variant="secondary"
              disabled={!newAssignee}
              loading={assignMutation.isPending}
              onClick={() => assignMutation.mutate(newAssignee)}
            >
              Assign
            </Button>
          </div>
        </div>

        {/* Add comment */}
        <div>
          <p className="text-xs font-medium text-gray-500 mb-1">Comment</p>
          <textarea
            rows={2}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add a comment…"
            className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm resize-none"
          />
          <Button
            size="sm"
            className="mt-1"
            disabled={!commentText.trim()}
            loading={commentMutation.isPending}
            onClick={() => commentMutation.mutate(commentText)}
          >
            Post
          </Button>
        </div>
      </div>
    </aside>
  );
}
