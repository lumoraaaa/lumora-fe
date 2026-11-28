export type DashboardPeriod = "7d" | "30d" | "90d";

export type DashboardData = {
  period: {
    key: DashboardPeriod;
    startAt: string;
    endAt: string;
    previousStartAt: string;
    previousEndAt: string;
    timeZone: string;
  };
  kpis: {
    revenueVnd: number;
    previousRevenueVnd: number;
    grossReceiptsVnd: number;
    depositsVnd: number;
    finalPaymentsVnd: number;
    refundsVnd: number;
    bookings: number;
    previousBookings: number;
    newCustomers: number;
    previousNewCustomers: number;
    averageBookingVnd: number | null;
    previousAverageBookingVnd: number | null;
    receivablesVnd: number;
    cancellationRate: number | null;
    previousCancellationRate: number | null;
  };
  trend: {
    date: string;
    revenueVnd: number;
    receiptsVnd: number;
    refundsVnd: number;
    bookings: number;
  }[];
  operations: {
    today: DashboardBooking[];
    upcoming: DashboardBooking[];
    tasks: { label: string; count: number; href: string }[];
  };
  services: {
    packages: {
      id: string;
      name: string;
      bookings: number;
      bookedValueVnd: number;
    }[];
    categories: {
      id: string;
      name: string;
      revenueVnd: number;
      receiptsVnd: number;
    }[];
  };
  staff: {
    id: string;
    name: string;
    shoots: number;
    completed: number;
    upcoming: number;
    onTimeRate: number | null;
  }[];
  customers: {
    new: number;
    repeat: number;
    top: {
      id: string;
      name: string;
      bookings: number;
      netPaidVnd: number;
    }[];
  };
  activity: {
    id: string;
    kind: string;
    bookingId: string;
    code: string | null;
    customerName: string;
    amountVnd: number;
    status: string | null;
    occurredAt: string;
    href: string;
  }[];
};

export type DashboardBooking = {
  id: string;
  code: string | null;
  customerName: string;
  packageName: string | null;
  startAt: string;
  endAt: string;
  status: string;
  photographerName: string;
};
