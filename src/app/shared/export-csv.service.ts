import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class ExportCSVService {
  constructor() {}

  downloadCsv(data: any[], filename: string = "export.csv"): void {
    if (!data || !data.length) {
      return;
    }

    // Get headers from the first object
    const headers = Object.keys(data[0]);

    // Create CSV content
    const csvContent = [
      // Add headers row
      headers.join(","),
      // Add data rows
      ...data.map((item) =>
        headers
          .map((header) => {
            const value = item[header];
            // Handle different data types
            const formattedValue = this.formatValue(value);
            return this.escapeValue(formattedValue);
          })
          .join(",")
      ),
    ].join("\n");

    // Create and download the file
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  private formatValue(value: any): string {
    if (value === null || value === undefined) {
      return "";
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    if (typeof value === "object") {
      return JSON.stringify(value);
    }
    return String(value);
  }

  private escapeValue(value: string): string {
    // If value contains comma, quotes, or newline, wrap it in quotes and escape existing quotes
    if (value.includes(",") || value.includes('"') || value.includes("\n")) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }
}
