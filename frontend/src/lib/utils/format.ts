export function centsToDisplay(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency
  }).format((Number(cents) || 0) / 100);
}

export function getGuestFullName(guest: {
  first_name: string;
  last_name: string;
}): string {
  return `${guest.first_name} ${guest.last_name}`.trim();
}

