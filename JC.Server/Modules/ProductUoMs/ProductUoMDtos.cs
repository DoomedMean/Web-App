using System;

namespace JC.Server.Modules.ProductUoMs
{
    public class ProductUoMDto
    {
        public int ProductUoMID { get; set; }
        public int ProductID { get; set; }
        public int UoMID { get; set; }
        public decimal ConversionFactor { get; set; }
        public decimal purchase_price { get; set; }
        public decimal selling_price { get; set; }
    }

    public class CreateProductUoMDto
    {
        public int ProductID { get; set; }
        public int UoMID { get; set; }
        public decimal ConversionFactor { get; set; }
        public decimal purchase_price { get; set; }
        public decimal selling_price { get; set; }
    }

    public class UpdateProductUoMDto
    {
        public int ProductUoMID { get; set; }
        public int ProductID { get; set; }
        public int UoMID { get; set; }
        public decimal ConversionFactor { get; set; }
        public decimal purchase_price { get; set; }
        public decimal selling_price { get; set; }
    }
}
