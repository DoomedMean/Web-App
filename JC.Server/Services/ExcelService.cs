using ClosedXML.Excel;
using DocumentFormat.OpenXml.Spreadsheet;
using JC.Server.Modules.Master.Categories;
using JC.Server.Modules.Master.Products;
using JC.Server.Modules.Master.UoMs;

namespace JC.Server.Services
{
    public class ExcelService : IExcelService
    {
        private readonly IUoMRepository _uomRepo;
        private readonly ICategoryRepository _categoryRepo;
        private readonly IProductRepository _productRepo;
        public ExcelService(
            IUoMRepository uomrepo, 
            ICategoryRepository categoryRepo,
            IProductRepository productRepo
            )
        {
            _uomRepo = uomrepo;
            _categoryRepo = categoryRepo;
            _productRepo = productRepo;
        }

        public async Task<byte[]> GenerateProductTemplate<T>(IEnumerable<T> data, string[] headers, Func<T, object[]> rowDataSelector)
        {
            using var workbook = new XLWorkbook();

            #region PO
            {
                var worksheet = workbook.Worksheets.Add("Products");
                worksheet.Ranges("A1:F10000").Style.Protection.SetLocked(false);
                worksheet.Row(1).Style.Protection.SetLocked(true);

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
                var protection = worksheet.Protect();
                protection.AllowElement(XLSheetProtectionElements.FormatColumns, true);
                protection.AllowElement(XLSheetProtectionElements.FormatRows, true);
            }

            // Convert to byte array
            using var stream = new MemoryStream();
            workbook.SaveAs(stream);
            return stream.ToArray();

            #endregion
        }

        public async Task<byte[]> GenerateExcelTemplate()
        {
            using var workbook = new XLWorkbook();

            #region Category
            {
                var worksheet = workbook.Worksheets.Add("Category");
                worksheet.Ranges("A1:D10000").Style.Protection.SetLocked(false);
                worksheet.Row(1).Style.Protection.SetLocked(true);

                var Header = new[] { "CategoryCode (Max:10 char(s)", "CategoryName (Max:100 char(s)", "Description (Max:255 char(s)", "isActive" };
                for (int i = 0; i < Header.Length; i++)
                {
                    worksheet.Cell(1, i + 1).Value = Header[i];
                    worksheet.Cell(1, i + 1).Style.Font.Bold = true;
                    worksheet.Cell(1, i + 1).Style.Fill.BackgroundColor = XLColor.LightGray;
                }

                var List = await _categoryRepo.GetAllAsync(isMasterPage: true);

                int row = 2;
                foreach (var rowList in List)
                {
                    worksheet.Cell(row, 1).Value = rowList.CategoryCode;
                    worksheet.Cell(row, 1).Style.Protection.SetLocked(true);
                    worksheet.Cell(row, 2).Value = rowList.CategoryName;
                    worksheet.Cell(row, 3).Value = rowList.Description;
                    worksheet.Cell(row, 4).Value = rowList.isActive ? 1 : 0;
                    row++;
                }

                var CodeColumnRange = worksheet.Range($"A2:A10000");
                var CodeValidation = CodeColumnRange.CreateDataValidation();
                CodeValidation.TextLength.EqualOrLessThan(10);
                CodeValidation.IgnoreBlanks = true;
                CodeValidation.ShowErrorMessage = true;
                CodeValidation.ErrorStyle = XLErrorStyle.Stop;
                CodeValidation.ErrorTitle = "Invalid Input";
                CodeValidation.ErrorMessage = "Code must equal 10 char(s) or less";

                var NameColumnRange = worksheet.Range($"B2:B10000");
                var NameValidation = NameColumnRange.CreateDataValidation();
                NameValidation.TextLength.EqualOrLessThan(100);
                NameValidation.IgnoreBlanks = true;
                NameValidation.ShowErrorMessage = true;
                NameValidation.ErrorStyle = XLErrorStyle.Stop;
                NameValidation.ErrorTitle = "Invalid Input";
                NameValidation.ErrorMessage = "Name must equal 100 char(s) or less";

                var descriptionColumnRange = worksheet.Range($"C2:C10000");
                var descriptionValidation = descriptionColumnRange.CreateDataValidation();
                descriptionValidation.TextLength.EqualOrLessThan(255);
                descriptionValidation.IgnoreBlanks = true;
                descriptionValidation.ShowErrorMessage = true;
                descriptionValidation.ErrorStyle = XLErrorStyle.Stop;
                descriptionValidation.ErrorTitle = "Invalid Input";
                descriptionValidation.ErrorMessage = "Description must equal 225 char(s) or less";


                var isActiveColumnRange = worksheet.Range($"D2:D10000");

                var isActiveValidation = isActiveColumnRange.CreateDataValidation();
                isActiveValidation.WholeNumber.Between(0, 1);
                isActiveValidation.IgnoreBlanks = true;
                isActiveValidation.ShowErrorMessage = true;
                isActiveValidation.ErrorStyle = XLErrorStyle.Stop;
                isActiveValidation.ErrorTitle = "Invalid Input";
                isActiveValidation.ErrorMessage = "Value must be 1 or 0";

                worksheet.SheetView.FreezeRows(1);
                worksheet.Columns().AdjustToContents();
                var protection = worksheet.Protect();
                protection.AllowElement(XLSheetProtectionElements.FormatColumns, true);
                protection.AllowElement(XLSheetProtectionElements.FormatRows, true);
            }
            #endregion

            #region Uom
            {
                var worksheet = workbook.Worksheets.Add("UoM");
                worksheet.Ranges("A1:D10000").Style.Protection.SetLocked(false);
                worksheet.Row(1).Style.Protection.SetLocked(true);

                var Header = new[] { "UomCode (Max:10 char(s)", "UoMName (Max:30 char(s)", "Description (Max:255 char(s)", "isActive" };
                for (int i = 0; i < Header.Length; i++)
                {
                    worksheet.Cell(1, i + 1).Value = Header[i];
                    worksheet.Cell(1, i + 1).Style.Font.Bold = true;
                    worksheet.Cell(1, i + 1).Style.Fill.BackgroundColor = XLColor.LightGray;
                }

                var List = await _uomRepo.GetAllAsync(isMasterPage: true);

                int row = 2;
                foreach (var rowList in List)
                {
                    worksheet.Cell(row, 1).Value = rowList.UomCode;
                    worksheet.Cell(row, 1).Style.Protection.SetLocked(true);
                    worksheet.Cell(row, 2).Value = rowList.UomName;
                    worksheet.Cell(row, 3).Value = rowList.Description;
                    worksheet.Cell(row, 4).Value = rowList.isActive ? 1 : 0;
                    row++;
                }

                var CodeColumnRange = worksheet.Range($"A2:A10000");
                var CodeValidation = CodeColumnRange.CreateDataValidation();
                CodeValidation.TextLength.EqualOrLessThan(10);
                CodeValidation.IgnoreBlanks = true;
                CodeValidation.ShowErrorMessage = true;
                CodeValidation.ErrorStyle = XLErrorStyle.Stop;
                CodeValidation.ErrorTitle = "Invalid Input";
                CodeValidation.ErrorMessage = "Code must equal 10 char(s) or less";

                var NameColumnRange = worksheet.Range($"B2:B10000");
                var NameValidation = NameColumnRange.CreateDataValidation();
                NameValidation.TextLength.EqualOrLessThan(30);
                NameValidation.IgnoreBlanks = true;
                NameValidation.ShowErrorMessage = true;
                NameValidation.ErrorStyle = XLErrorStyle.Stop;
                NameValidation.ErrorTitle = "Invalid Input";
                NameValidation.ErrorMessage = "Name must equal 30 char(s) or less";

                var descriptionColumnRange = worksheet.Range($"C2:C10000");
                var descriptionValidation = descriptionColumnRange.CreateDataValidation();
                descriptionValidation.TextLength.EqualOrLessThan(255);
                descriptionValidation.IgnoreBlanks = true;
                descriptionValidation.ShowErrorMessage = true;
                descriptionValidation.ErrorStyle = XLErrorStyle.Stop;
                descriptionValidation.ErrorTitle = "Invalid Input";
                descriptionValidation.ErrorMessage = "Description must equal 225 char(s) or less";

                var isActiveColumnRange = worksheet.Range($"D2:D10000");
                var isActiveValidation = isActiveColumnRange.CreateDataValidation();
                isActiveValidation.WholeNumber.Between(0, 1);
                isActiveValidation.IgnoreBlanks = true;
                isActiveValidation.ShowErrorMessage = true;
                isActiveValidation.ErrorStyle = XLErrorStyle.Stop;
                isActiveValidation.ErrorTitle = "Invalid Input";
                isActiveValidation.ErrorMessage = "Value must be 1 or 0";

                worksheet.SheetView.FreezeRows(1);
                worksheet.Columns().AdjustToContents();
                var protection = worksheet.Protect();
                protection.AllowElement(XLSheetProtectionElements.FormatColumns, true);
                protection.AllowElement(XLSheetProtectionElements.FormatRows, true);
            }
            #endregion

            #region Product
            {
                var worksheet = workbook.Worksheets.Add("Product");
                worksheet.Ranges("A1:I10000").Style.Protection.SetLocked(false);
                worksheet.Row(1).Style.Protection.SetLocked(true);

                var Header = new[] {
                    "ProductCode (Max:10 char(s)",
                    "ProductName (Max:150 char(s)",
                    "isActive",
                    "CategoryCode (Max:10 char(s)",
                    "Description (Max:255 char(s)",
                    "UomCode (Max:10 char(s)",
                    "ConversionFactor (Max:18 digit(s)",
                    "Purchase Price (Max:18 digit(s)",
                    "Selling Price(Max:18 digit(s)"
                };

                for (int i = 0; i < Header.Length; i++)
                {
                    worksheet.Cell(1, i + 1).Value = Header[i];
                    worksheet.Cell(1, i + 1).Style.Font.Bold = true;
                    worksheet.Cell(1, i + 1).Style.Fill.BackgroundColor = XLColor.LightGray;
                }

                var List = await _productRepo.GetAllAsync(isMasterPage: true);

                int row = 2;
                foreach (var rowList in List)
                {
                    var productuoms = rowList.ProductUoMs.Where(a => a.ProductID == rowList.ProductID);

                    foreach (var productuom in productuoms)
                    {
                        var uomcode = (await _uomRepo.GetByIdAsync(productuom.UomID))?.UomCode;

                        worksheet.Cell(row, 1).Value = rowList.ProductCode;
                        worksheet.Cell(row, 1).Style.Protection.SetLocked(true);
                        worksheet.Cell(row, 2).Value = rowList.ProductName;
                        worksheet.Cell(row, 3).Value = rowList.isActive ? 1 : 0;
                        worksheet.Cell(row, 4).Value = rowList.Category.CategoryCode;
                        worksheet.Cell(row, 5).Value = rowList.Description;
                        worksheet.Cell(row, 6).Value = uomcode;
                        worksheet.Cell(row, 7).Value = productuom.ConversionFactor;
                        worksheet.Cell(row, 8).Value = productuom.purchase_price;
                        worksheet.Cell(row, 9).Value = productuom.selling_price;
                        row++;
                    }
                }

                var CodeColumnRange = worksheet.Range($"A2:A10000");
                var CodeValidation = CodeColumnRange.CreateDataValidation();
                CodeValidation.TextLength.EqualOrLessThan(10);
                CodeValidation.IgnoreBlanks = true;
                CodeValidation.ShowErrorMessage = true;
                CodeValidation.ErrorStyle = XLErrorStyle.Stop;
                CodeValidation.ErrorTitle = "Invalid Input";
                CodeValidation.ErrorMessage = "Code must equal 10 char(s) or less";

                var NameColumnRange = worksheet.Range($"B2:B10000");
                var NameValidation = NameColumnRange.CreateDataValidation();
                NameValidation.TextLength.EqualOrLessThan(150);
                NameValidation.IgnoreBlanks = true;
                NameValidation.ShowErrorMessage = true;
                NameValidation.ErrorStyle = XLErrorStyle.Stop;
                NameValidation.ErrorTitle = "Invalid Input";
                NameValidation.ErrorMessage = "Name must equal 150 char(s) or less";

                var isActiveColumnRange = worksheet.Range($"C2:C10000");
                var isActiveValidation = isActiveColumnRange.CreateDataValidation();
                isActiveValidation.WholeNumber.Between(0, 1);
                isActiveValidation.IgnoreBlanks = true;
                isActiveValidation.ShowErrorMessage = true;
                isActiveValidation.ErrorStyle = XLErrorStyle.Stop;
                isActiveValidation.ErrorTitle = "Invalid Input";
                isActiveValidation.ErrorMessage = "Value must be 1 or 0";

                var categoryColumnRange = worksheet.Range($"D2:D10000");
                var categoryValidation = categoryColumnRange.CreateDataValidation();
                categoryValidation.List("Category!$A$2:$A$1000");
                categoryValidation.IgnoreBlanks = true;
                categoryValidation.InCellDropdown = true;
                categoryValidation.ShowErrorMessage = true;
                categoryValidation.ErrorStyle = XLErrorStyle.Stop;
                categoryValidation.ErrorTitle = "Invalid Input";
                categoryValidation.ErrorMessage = "Please select a value from the list only";

                var descriptionColumnRange = worksheet.Range($"E2:E10000");
                var descriptionValidation = descriptionColumnRange.CreateDataValidation();
                descriptionValidation.TextLength.EqualOrLessThan(255);
                descriptionValidation.IgnoreBlanks = true;
                descriptionValidation.ShowErrorMessage = true;
                descriptionValidation.ErrorStyle = XLErrorStyle.Stop;
                descriptionValidation.ErrorTitle = "Invalid Input";
                descriptionValidation.ErrorMessage = "Description must equal 225 char(s) or less";

                var uomColumnRange = worksheet.Range($"F2:F10000");
                var uomValidation = uomColumnRange.CreateDataValidation();
                uomValidation.List("UoM!$A$2:$A$1000");
                uomValidation.IgnoreBlanks = true;
                uomValidation.InCellDropdown = true;
                uomValidation.ShowErrorMessage = true;
                uomValidation.ErrorStyle = XLErrorStyle.Stop;
                uomValidation.ErrorTitle = "Invalid Input";
                uomValidation.ErrorMessage = "Please select a value from the list only";

                var cfColumnRange = worksheet.Range($"G2:G10000");
                var cfValidation = cfColumnRange.CreateDataValidation();
                cfValidation.Decimal.Between(0.000001, 1000000);
                cfValidation.IgnoreBlanks = true;
                cfValidation.ShowErrorMessage = true;
                cfValidation.ErrorStyle = XLErrorStyle.Stop;
                cfValidation.ErrorTitle = "Invalid Input";
                cfValidation.ErrorMessage = "Value must be greater than 0";

                var purchasePriceColumnRange = worksheet.Range($"H2:H10000");
                var purchasePriceValidation = purchasePriceColumnRange.CreateDataValidation();
                purchasePriceValidation.WholeNumber.EqualOrGreaterThan(0);
                purchasePriceValidation.IgnoreBlanks = true;
                purchasePriceValidation.ShowErrorMessage = true;
                purchasePriceValidation.ErrorStyle = XLErrorStyle.Stop;
                purchasePriceValidation.ErrorTitle = "Invalid Input";
                purchasePriceValidation.ErrorMessage = "Value must be greater than or equal to 0";

                var sellingPriceColumnRange = worksheet.Range($"I2:I10000");
                var sellingPriceValidation = sellingPriceColumnRange.CreateDataValidation();
                sellingPriceValidation.WholeNumber.EqualOrGreaterThan(0);
                sellingPriceValidation.IgnoreBlanks = true;
                sellingPriceValidation.ShowErrorMessage = true;
                sellingPriceValidation.ErrorStyle = XLErrorStyle.Stop;
                sellingPriceValidation.ErrorTitle = "Invalid Input";
                sellingPriceValidation.ErrorMessage = "Value must be greater than or equal to 0";

                worksheet.SheetView.FreezeRows(1);
                worksheet.Columns().AdjustToContents();
                var protection = worksheet.Protect();
                protection.AllowElement(XLSheetProtectionElements.FormatColumns, true);
                protection.AllowElement(XLSheetProtectionElements.FormatRows, true);
            }
            #endregion

            #region PO-SO
            {
                var worksheet = workbook.Worksheets.Add("PO-SO");
                worksheet.Ranges("A1:E10000").Style.Protection.SetLocked(false);
                worksheet.Row(1).Style.Protection.SetLocked(true);
                worksheet.Column(6).Style.Protection.SetLocked(true); //Product Code
                worksheet.Column(7).Style.Protection.SetLocked(true); //Uom Code

                worksheet.Columns().Width = 15;
                worksheet.Cells().Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;

                worksheet.Column(1).Width = 50;
                worksheet.Column(1).Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Justify;

                var Header = new[] { 
                    "Product Name", 
                    "Uom Name",
                    "Qty",
                    "Purchase Price",
                    "Selling Price",
                };

                for (int i = 0; i < Header.Length; i++)
                {
                    worksheet.Cell(1, i + 1).Value = Header[i];
                    worksheet.Cell(1, i + 1).Style.Font.Bold = true;
                    worksheet.Cell(1, i + 1).Style.Fill.BackgroundColor = XLColor.LightGray;
                }

                var productNameColumnRange = worksheet.Range($"A2:A10000");
                var productNameValidation = productNameColumnRange.CreateDataValidation();
                productNameValidation.List("Product!$B$2:$B$1000");
                productNameValidation.IgnoreBlanks = true;
                productNameValidation.InCellDropdown = true;
                productNameValidation.ShowErrorMessage = true;
                productNameValidation.ErrorStyle = XLErrorStyle.Stop;
                productNameValidation.ErrorTitle = "Invalid Input";
                productNameValidation.ErrorMessage = "Please select a value from the list only";

                var uomRange = worksheet.Range("B2:B10000");
                var uomValidation = uomRange.CreateDataValidation();
                uomValidation.List("Uom!$B$2:$B$1000");
                uomValidation.IgnoreBlanks = true;
                uomValidation.InCellDropdown = true;
                uomValidation.ShowErrorMessage = true;
                uomValidation.ErrorTitle = "Invalid Input";
                uomValidation.ErrorMessage = "Select UOM from dropdown";

                var purchasePriceColumnRange = worksheet.Range($"D2:D10000");
                var purchasePriceValidation = purchasePriceColumnRange.CreateDataValidation();
                purchasePriceValidation.WholeNumber.EqualOrGreaterThan(0);
                purchasePriceValidation.IgnoreBlanks = true;
                purchasePriceValidation.ShowErrorMessage = true;
                purchasePriceValidation.ErrorStyle = XLErrorStyle.Stop;
                purchasePriceValidation.ErrorTitle = "Invalid Input";
                purchasePriceValidation.ErrorMessage = "Value must be greater than or equal to 0";

                var sellingPriceColumnRange = worksheet.Range($"E2:E10000");
                var sellingPriceValidation = sellingPriceColumnRange.CreateDataValidation();
                sellingPriceValidation.WholeNumber.EqualOrGreaterThan(0);
                sellingPriceValidation.IgnoreBlanks = true;
                sellingPriceValidation.ShowErrorMessage = true;
                sellingPriceValidation.ErrorStyle = XLErrorStyle.Stop;
                sellingPriceValidation.ErrorTitle = "Invalid Input";
                sellingPriceValidation.ErrorMessage = "Value must be greater than or equal to 0";

                // Auto-fit columns
                worksheet.SheetView.FreezeRows(1);
                var protection = worksheet.Protect();
                protection.AllowElement(XLSheetProtectionElements.FormatColumns, true);
                protection.AllowElement(XLSheetProtectionElements.FormatRows, true);
            }
            #endregion

            // Convert to byte array
            using var stream = new MemoryStream();
            workbook.SaveAs(stream);
            return stream.ToArray();
        }
    }
}