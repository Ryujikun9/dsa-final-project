package com.barangay.drrm.util;

import com.barangay.drrm.model.InventoryItem;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/**
 * Lightweight pure-Java OOXML (.xlsx) generator for exporting inventory items to Excel
 * without external dependencies.
 */
public final class ExcelExportUtil {

    private static final String[] HEADERS = {
            "ID", "SKU", "Name", "Category", "Quantity",
            "Unit", "Status", "Threshold", "ExpirationDate", "Supplier"
    };

    private ExcelExportUtil() {
    }

    public static byte[] exportInventoryToXlsx(List<InventoryItem> items) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream();
             ZipOutputStream zos = new ZipOutputStream(baos, StandardCharsets.UTF_8)) {

            writeEntry(zos, "[Content_Types].xml", contentTypesXml());
            writeEntry(zos, "_rels/.rels", rootRelsXml());
            writeEntry(zos, "xl/workbook.xml", workbookXml());
            writeEntry(zos, "xl/_rels/workbook.xml.rels", workbookRelsXml());
            writeEntry(zos, "xl/styles.xml", stylesXml());
            writeEntry(zos, "xl/worksheets/sheet1.xml", sheetXml(items));

            zos.finish();
            return baos.toByteArray();
        } catch (IOException e) {
            throw new IllegalStateException("Failed to generate Excel workbook", e);
        }
    }

    private static void writeEntry(ZipOutputStream zos, String name, String content) throws IOException {
        zos.putNextEntry(new ZipEntry(name));
        zos.write(content.getBytes(StandardCharsets.UTF_8));
        zos.closeEntry();
    }

    private static String contentTypesXml() {
        return """
                <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
                <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
                  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
                  <Default Extension="xml" ContentType="application/xml"/>
                  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
                  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
                  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
                </Types>
                """;
    }

    private static String rootRelsXml() {
        return """
                <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
                <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
                  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
                </Relationships>
                """;
    }

    private static String workbookXml() {
        return """
                <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
                <workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
                          xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
                  <sheets>
                    <sheet name="Inventory" sheetId="1" r:id="rId1"/>
                  </sheets>
                </workbook>
                """;
    }

    private static String workbookRelsXml() {
        return """
                <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
                <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
                  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
                  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
                </Relationships>
                """;
    }

    private static String stylesXml() {
        return """
                <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
                <styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
                  <fonts count="2">
                    <font><sz val="11"/><name val="Calibri"/></font>
                    <font><b/><sz val="11"/><name val="Calibri"/></font>
                  </fonts>
                  <fills count="2">
                    <fill><patternFill patternType="none"/></fill>
                    <fill><patternFill patternType="gray125"/></fill>
                  </fills>
                  <borders count="1">
                    <border><left/><right/><top/><bottom/><diagonal/></border>
                  </borders>
                  <cellStyleXfs count="1">
                    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
                  </cellStyleXfs>
                  <cellXfs count="2">
                    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
                    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
                  </cellXfs>
                </styleSheet>
                """;
    }

    private static String sheetXml(List<InventoryItem> items) {
        StringBuilder sb = new StringBuilder();
        sb.append("<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>");
        sb.append("<worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\">");
        sb.append("<cols>");
        sb.append("<col min=\"1\" max=\"1\" width=\"8\" customWidth=\"1\"/>");
        sb.append("<col min=\"2\" max=\"2\" width=\"18\" customWidth=\"1\"/>");
        sb.append("<col min=\"3\" max=\"3\" width=\"28\" customWidth=\"1\"/>");
        sb.append("<col min=\"4\" max=\"4\" width=\"20\" customWidth=\"1\"/>");
        sb.append("<col min=\"5\" max=\"6\" width=\"12\" customWidth=\"1\"/>");
        sb.append("<col min=\"7\" max=\"7\" width=\"16\" customWidth=\"1\"/>");
        sb.append("<col min=\"8\" max=\"9\" width=\"16\" customWidth=\"1\"/>");
        sb.append("<col min=\"10\" max=\"10\" width=\"24\" customWidth=\"1\"/>");
        sb.append("</cols>");
        sb.append("<sheetData>");

        // Header row (row 1, bold style s="1")
        sb.append("<row r=\"1\">");
        for (int c = 0; c < HEADERS.length; c++) {
            sb.append(stringCell(colRef(c) + "1", HEADERS[c], true));
        }
        sb.append("</row>");

        int rowNum = 2;
        for (InventoryItem item : items) {
            sb.append("<row r=\"").append(rowNum).append("\">");
            sb.append(numberCell("A" + rowNum, item.getId()));
            sb.append(stringCell("B" + rowNum, item.getSku(), false));
            sb.append(stringCell("C" + rowNum, item.getName(), false));
            sb.append(stringCell("D" + rowNum, item.getCategory() != null ? item.getCategory().name() : "", false));
            sb.append(numberCell("E" + rowNum, item.getQuantity()));
            sb.append(stringCell("F" + rowNum, item.getUnit(), false));
            sb.append(stringCell("G" + rowNum, item.getStatus() != null ? item.getStatus().name() : "", false));
            sb.append(numberCell("H" + rowNum, item.getLowStockThreshold()));
            sb.append(stringCell("I" + rowNum, item.getExpirationDate() != null ? item.getExpirationDate().toString() : "", false));
            sb.append(stringCell("J" + rowNum, item.getSupplier(), false));
            sb.append("</row>");
            rowNum++;
        }

        sb.append("</sheetData></worksheet>");
        return sb.toString();
    }

    private static String colRef(int index) {
        return String.valueOf((char) ('A' + index));
    }

    private static String numberCell(String ref, Number value) {
        if (value == null) {
            return stringCell(ref, "", false);
        }
        return "<c r=\"" + ref + "\"><v>" + value + "</v></c>";
    }

    private static String stringCell(String ref, String value, boolean bold) {
        String safe = escapeXml(value != null ? value : "");
        String style = bold ? " s=\"1\"" : "";
        return "<c r=\"" + ref + "\" t=\"inlineStr\"" + style + "><is><t>" + safe + "</t></is></c>";
    }

    private static String escapeXml(String s) {
        return s.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&apos;");
    }
}
