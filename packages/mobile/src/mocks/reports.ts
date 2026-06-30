import type { Report } from "@app/shared";

// TODO: Replace these placeholder images with images relevant to your domain.
// Free images from Unsplash — replace with your own assets or CDN URLs.
const PLACEHOLDER_IMAGES = {
  outdoor1:
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80",
  outdoor2:
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
  urban1:
    "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=800&q=80",
  urban2:
    "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=800&q=80",
  rural1:
    "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=800&q=80",
} as const;

// TODO: Replace these coordinates and location names with realistic data for
// your deployment region. Current values use generic world city coordinates.
export const MOCK_REPORTS: Report[] = [
  {
    id: "mock-1",
    userId: "mock-user-1",
    // TODO: Replace with a real location name from your domain
    text: "Central Park, North Section – near the main entrance",
    latitude: 40.7812,
    longitude: -73.9665,
    numberTotal: 6,
    // TODO: Rename secondaryAttribute to match your domain (e.g. "hasCasualties", "isPriority")
    secondaryAttribute: "Yes",
    notes: "Group observed near the pedestrian path. Active and approaching visitors.",
    imageUrl: PLACEHOLDER_IMAGES.outdoor1,
    status: "new",
    assignedTo: null,
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-2",
    userId: "mock-user-2",
    text: "Riverside District, East Side – waterfront promenade",
    latitude: 51.5074,
    longitude: -0.1278,
    numberTotal: 3,
    secondaryAttribute: "No",
    status: "new",
    assignedTo: null,
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-3",
    userId: "mock-user-1",
    text: "Hillside Trail, Lookout Point – near the observation deck",
    latitude: 37.7749,
    longitude: -122.4194,
    numberTotal: 8,
    secondaryAttribute: "Yes",
    notes: "Large group active in the area. Multiple witnesses reported the sighting.",
    imageUrl: PLACEHOLDER_IMAGES.outdoor2,
    status: "new",
    assignedTo: null,
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-4",
    userId: "mock-user-2",
    text: "Harbor Area, South Pier – coastal walkway near the docks",
    latitude: -33.8688,
    longitude: 151.2093,
    numberTotal: 2,
    secondaryAttribute: "No",
    imageUrl: PLACEHOLDER_IMAGES.urban1,
    status: "new",
    assignedTo: null,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-5",
    userId: "mock-user-1",
    text: "University Campus, West Grounds – near the botanical garden",
    latitude: 48.8566,
    longitude: 2.3522,
    numberTotal: 5,
    secondaryAttribute: "Yes",
    notes: "Observed on the grounds. Staff on site monitoring the situation.",
    status: "acknowledged",
    assignedTo: null,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-6",
    userId: "mock-user-2",
    text: "Industrial Zone, Section B – warehouse district near the rail yard",
    latitude: 35.6762,
    longitude: 139.6503,
    numberTotal: 4,
    secondaryAttribute: "No",
    imageUrl: PLACEHOLDER_IMAGES.urban2,
    status: "acknowledged",
    assignedTo: null,
    createdAt: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-7",
    userId: "mock-user-1",
    text: "Tourist District, Market Square – visitor area near the plaza",
    latitude: 19.4326,
    longitude: -99.1332,
    numberTotal: 10,
    secondaryAttribute: "Yes",
    notes: "Multiple reports from visitors. Coordinator on site.",
    imageUrl: PLACEHOLDER_IMAGES.outdoor1,
    status: "acknowledged",
    assignedTo: null,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-8",
    userId: "mock-user-2",
    text: "Botanical Gardens, Lower Terraces – garden walkway near the greenhouses",
    latitude: -23.5505,
    longitude: -46.6333,
    numberTotal: 7,
    secondaryAttribute: "Yes",
    notes: "Activity observed near the garden exhibits. Staff requested assistance.",
    imageUrl: PLACEHOLDER_IMAGES.outdoor2,
    status: "assigned",
    assignedTo: "officer-001",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-9",
    userId: "mock-user-1",
    text: "Nature Reserve, Interior Track – forest trail near the ranger station",
    latitude: 1.3521,
    longitude: 103.8198,
    numberTotal: 12,
    secondaryAttribute: "Yes",
    status: "assigned",
    assignedTo: "officer-002",
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-10",
    userId: "mock-user-2",
    text: "Hilltop Viewpoint, Panorama Road – scenic overlook on the north trail",
    latitude: 55.7558,
    longitude: 37.6173,
    numberTotal: 1,
    secondaryAttribute: "No",
    notes: "Lone sighting. Subject appeared stationary. Follow-up recommended.",
    imageUrl: PLACEHOLDER_IMAGES.rural1,
    status: "assigned",
    assignedTo: "officer-001",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-11",
    userId: "mock-user-1",
    text: "Community Park, East End – recreational area near the sports fields",
    latitude: -34.6037,
    longitude: -58.3816,
    numberTotal: 9,
    secondaryAttribute: "No",
    status: "assigned",
    assignedTo: "officer-002",
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-12",
    userId: "mock-user-2",
    text: "Forest Reserve, Boundary Road – protected zone near the access gate",
    latitude: 6.5244,
    longitude: 3.3792,
    numberTotal: 4,
    secondaryAttribute: "No",
    notes: "Resolved after field team completed a site assessment.",
    imageUrl: PLACEHOLDER_IMAGES.outdoor1,
    status: "resolved",
    assignedTo: "officer-001",
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-13",
    userId: "mock-user-1",
    text: "Agricultural Area, Farm Road – field boundary near the irrigation channel",
    latitude: 28.6139,
    longitude: 77.2090,
    numberTotal: 3,
    secondaryAttribute: "Yes",
    notes: "Situation resolved. Field officers completed the response.",
    status: "resolved",
    assignedTo: "officer-002",
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-14",
    userId: "mock-user-2",
    text: "Coastal Village, Northern Shore – fishing area near the boat launch",
    latitude: -4.0435,
    longitude: 39.6682,
    numberTotal: 6,
    secondaryAttribute: "No",
    imageUrl: PLACEHOLDER_IMAGES.rural1,
    status: "resolved",
    assignedTo: "officer-001",
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-15",
    userId: "mock-user-1",
    text: "Farmland, Eastern Plots – crop fields near the old processing plant",
    latitude: 41.0082,
    longitude: 28.9784,
    numberTotal: 5,
    secondaryAttribute: "Yes",
    notes: "Resolved after coordination with local landowners. Situation stabilised.",
    imageUrl: PLACEHOLDER_IMAGES.outdoor2,
    status: "resolved",
    assignedTo: "officer-002",
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const MOCK_REPORT_MAP: Record<string, Report> = Object.fromEntries(
  MOCK_REPORTS.map((r) => [r.id, r]),
);

// ─── Mock CRUD helpers ────────────────────────────────────────────────────────
// These let the details screen mutate in-memory mock data and notify the feed.

type Subscriber = () => void;
const _subscribers: Subscriber[] = [];

export function subscribeToMockChanges(cb: Subscriber): () => void {
  _subscribers.push(cb);
  return () => {
    const idx = _subscribers.indexOf(cb);
    if (idx !== -1) _subscribers.splice(idx, 1);
  };
}

function notifyMockSubscribers() {
  for (const cb of _subscribers) cb();
}

export function mockUpdateReport(
  id: string,
  patch: Partial<Omit<Report, "id" | "userId" | "createdAt">>,
): void {
  const idx = MOCK_REPORTS.findIndex((r) => r.id === id);
  if (idx === -1) return;
  const updated = {
    ...MOCK_REPORTS[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  MOCK_REPORTS[idx] = updated;
  MOCK_REPORT_MAP[id] = updated;
  notifyMockSubscribers();
}

export function mockDeleteReport(id: string): void {
  const idx = MOCK_REPORTS.findIndex((r) => r.id === id);
  if (idx === -1) return;
  MOCK_REPORTS.splice(idx, 1);
  MOCK_REPORT_MAP[id] = undefined as unknown as Report;
  notifyMockSubscribers();
}
