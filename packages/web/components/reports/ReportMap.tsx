"use client";

import { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { ReportsResponse } from "@/hooks/useReports";

type Report = ReportsResponse["data"][number];

const STATUS_COLORS: Record<string, string> = {
  new: "#ef4444",
  acknowledged: "#f97316",
  assigned: "#3b82f6",
  resolved: "#22c55e",
};

function createMarkerIcon(color: string): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div style="
      width: 14px; height: 14px;
      border-radius: 50%;
      background: ${color};
      border: 2px solid white;
      box-shadow: 0 1px 4px rgba(0,0,0,0.4);
    "></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

function FitBounds({ reports }: { reports: Report[] }) {
  const map = useMap();

  useEffect(() => {
    if (reports.length === 0) return;
    const bounds = L.latLngBounds(
      reports.map((r) => [r.latitude, r.longitude])
    );
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }, [map, reports]);

  return null;
}

interface ReportMapProps {
  reports: Report[];
  onSelect: (report: Report) => void;
}

export function ReportMap({ reports, onSelect }: ReportMapProps) {
  return (
    <MapContainer
      center={[13.1, -59.6]}
      zoom={11}
      className="h-full w-full rounded-lg"
      style={{ zIndex: 0 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds reports={reports} />
      {reports.map((report) => (
        <Marker
          key={report.id}
          position={[report.latitude, report.longitude]}
          icon={createMarkerIcon(STATUS_COLORS[report.status] ?? "#6b7280")}
          eventHandlers={{ click: () => onSelect(report) }}
        >
          <Popup>
            <strong>{report.text}</strong>
            <br />
            Count: {report.numberTotal}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
