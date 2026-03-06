using ClosedXML.Excel;

namespace JC.Server.Services
{
    public class ExcelService : IExcelService
    {
        public byte[] GenerateProductTemplate<T>(IEnumerable<T> data, string[] headers, Func<T, object[]> rowDataSelector)
        {
            using var workbook = new XLWorkbook();
            var worksheet = workbook.Worksheets.Add("Products");

            // Add headers
            for (int i = 0; i < headers.Length; i++)
            {
                worksheet.Cell(1, i + 1).Value = headers[i];
                worksheet.Cell(1, i + 1).Style.Font.Bold = true;
                worksheet.Cell(1, i + 1).Style.Fill.BackgroundColor = XLColor.LightGray;
            }

            // Add data rows
            int row = 2;
            foreach (var item in data)
            {
                var rowData = rowDataSelector(item);
                for (int col = 0; col < rowData.Length; col++)
                {
                    worksheet.Cell(row, col + 1).Value = rowData[col]?.ToString();
                }
                row++;
            }

            // Auto-fit columns
            worksheet.Columns().AdjustToContents();

            // Convert to byte array
            using var stream = new MemoryStream();
            workbook.SaveAs(stream);
            return stream.ToArray();
        }
    }
}
