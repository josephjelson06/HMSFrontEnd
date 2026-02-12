import { Guest } from "@/lib/types/guests";

export function exportGuestData(guests: Guest[]) {
  // Define the headers matching requirements
  const headers = [
    // Identity
    "First Name", "Last Name", "Nationality", "Passport/ID", "DOB",
    // Contact
    "Email", "Phone", "Address",
    // Stay
    "Booking ID", "Room Number", "Status", "Check-In Date", "Check-Out Date", "Actual Check-In", "Actual Check-Out",
    // Financials
    "Currency", "Room Rate", "Total Charges", "Total Paid", "Balance Due", "Payment Method (Last 4)",
    // Marketing
    "Source", "Loyalty Tier", "Marketing Opt-In",
    // Metadata
    "Created By", "Created At"
  ];

  // Map data to CSV rows
  const rows = guests.map(guest => [
    // Identity
    guest.first_name,
    guest.last_name,
    guest.nationality || "",
    guest.passport_number || "",
    guest.dob || "",
    // Contact
    guest.email || "",
    guest.phone || "",
    guest.address || "",
    // Stay
    guest.booking_id || "",
    guest.room_number || "Unassigned",
    guest.status,
    guest.check_in_at ? new Date(guest.check_in_at).toLocaleDateString() : "",
    guest.check_out_at ? new Date(guest.check_out_at).toLocaleDateString() : "",
    guest.actual_check_in || "",
    guest.actual_check_out || "",
    // Financials
    guest.currency || "USD",
    guest.room_rate?.toFixed(2) || "0.00",
    guest.total_charges?.toFixed(2) || "0.00",
    guest.total_paid?.toFixed(2) || "0.00",
    guest.balance?.toFixed(2) || "0.00",
    guest.payment_method_last4 || "",
    // Marketing
    guest.source || "Direct",
    guest.loyalty_tier || "Standard",
    guest.marketing_opt_in ? "Yes" : "No",
    // Metadata
    guest.created_by_name || "System",
    guest.created_at || ""
  ]);

  // Generate CSV content
  const csvContent = [
    headers.join(","),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
  ].join("\n");

  // Trigger download
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `guest_registry_export_${new Date().toISOString().slice(0, 10)}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
