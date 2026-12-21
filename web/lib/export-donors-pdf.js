
// Download the currently displayed donor search results as a PDF.
export const downloadDonorsPdf = async ({
  donors,
  page,
  totalPages,
  total,
}) => {
  if (!Array.isArray(donors) || donors.length === 0) {
    return false;
  }

  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;

  const generatedAt = new Date();

  const generatedDateTime = generatedAt.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  });

  // PDF heading
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(127, 29, 29);
  doc.text("VitalBlood - Blood Search Results", margin, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);

  doc.text(
    `Showing ${donors.length} of ${total ?? donors.length} donors | Page ${page} of ${totalPages ?? 1}`,
    margin,
    26
  );

  doc.text(`Generated on ${generatedDateTime}`, margin, 32);

  doc.setDrawColor(127, 29, 29);
  doc.setLineWidth(0.4);
  doc.line(margin, 36, pageWidth - margin, 36);

  const rows = donors.map((donor, index) => [
    index + 1,
    donor.name || "Unnamed Donor",
    donor.bloodGroup || "N/A",
    donor.district || "Not specified",
    donor.upazila || "Not specified",
  ]);

  autoTable(doc, {
    startY: 42,
    head: [["#", "Donor Name", "Blood Group", "District", "Upazila"]],
    body: rows,
    theme: "striped",
    margin: {
      top: 20,
      right: margin,
      bottom: 20,
      left: margin,
    },
    styles: {
      font: "helvetica",
      fontSize: 9.5,
      cellPadding: 3,
      textColor: [37, 37, 37],
      lineColor: [229, 231, 235],
      lineWidth: 0.1,
      overflow: "linebreak",
      valign: "middle",
    },
    headStyles: {
      fillColor: [127, 29, 29],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9.5,
      lineWidth: 0,
    },
    alternateRowStyles: {
      fillColor: [250, 245, 239],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 48 },
      2: {
        cellWidth: 30,
        halign: "center",
        fontStyle: "bold",
      },
      3: { cellWidth: 47 },
      4: { cellWidth: 47 },
    },
    didDrawPage: (data) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);

      doc.text(
        "VitalBlood - Every Drop Counts",
        margin,
        pageHeight - 8
      );

      doc.text(
        `Page ${data.pageNumber}`,
        pageWidth - margin,
        pageHeight - 8,
        { align: "right" }
      );
    },
  });

  const dateStamp = generatedAt.toISOString().slice(0, 10);

  doc.save(
    `vitalblood-blood-search-results-page-${page}-${dateStamp}.pdf`
  );

  return true;
};
