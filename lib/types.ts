export type UserRole = "CUSTOMER" | "PHOTOGRAPHER" | "ADMIN";
export type User = { id: string; email: string; name: string; role: UserRole };

export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
};

export type ServiceAddOn = {
  id: string;
  packageId: string;
  name: string;
  description: string | null;
  priceVnd: number;
  isActive: boolean;
  sortOrder: number;
};

export type ServicePackage = {
  id: string;
  categoryId: string;
  category: Pick<Category, "id" | "slug" | "name">;
  slug: string;
  name: string;
  summary: string | null;
  description: string | null;
  priceVnd: number;
  durationMinutes: number;
  deliveredPhotoCount: number;
  editedPhotoCount: number;
  deliveryDays?: number;
  styleTags: string[];
  coverImageUrl: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  addOns?: ServiceAddOn[];
};

export type Photographer = {
  id: string;
  userId: string;
  displayName: string;
  bio: string | null;
  styles: string[];
  experienceYears: number;
  isAvailable: boolean;
  headline?: string | null;
  specialties?: string[];
  serviceAreas?: string[];
  maxShootsPerDay?: number;
  equipment?: PhotographerEquipment[];
  user: {
    id: string;
    email: string;
    name: string;
    status: "INVITED" | "ACTIVE" | "SUSPENDED";
  };
};

export type StudioBranch = {
  id: string;
  name: string;
  address: string;
};

export type Studio = {
  id: string;
  name: string;
  tagline: string | null;
  introduction: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  address: string | null;
  branches: StudioBranch[];
  serviceAreas: string[];
  openingHours: Record<string, string> | null;
  bookingBufferMinutes: number;
  rescheduleCutoffHours: number;
  contactEmail: string | null;
  contactPhone: string | null;
  paymentPolicy: string | null;
  reschedulePolicy: string | null;
  cancellationPolicy: string | null;
  cancellationTiers?: { minHoursBefore: number; refundPercent: number }[];
};

export type EquipmentCategory =
  | "CAMERA"
  | "LENS"
  | "LIGHTING"
  | "DRONE"
  | "OTHER";
export type PhotographerEquipment = {
  id: string;
  category: EquipmentCategory;
  name: string;
  notes: string | null;
  sortOrder: number;
};
